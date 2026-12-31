---
id: scaling-throughput
title: Scaling Throughput
sidebar_label: Scaling Throughput
sidebar_position: 18
mdx:
  format: md
---

# Scaling Throughput

One `CamundaAsyncClient` runs on one `asyncio` event loop, and one event loop uses at most one CPU core. Under load, the client's own work (building requests, parsing responses, validating models) fills that core. After that, more job workers, a higher `max_concurrent_jobs` or more `asyncio` tasks in the same process do not add throughput. More processes do.

- **Scale with processes.** Create one `CamundaAsyncClient` per process and run several processes per host, up to about one per core. Use `multiprocessing` as shown below, or run more containers or pods.
- **Keep requests in flight per client in the tens, not the hundreds**, and within the connection pool size. See [Bound bulk operations](#bound-bulk-operations).
- **Keep slow handler code off the event loop.** See [Blocking and CPU-heavy handlers](#blocking-and-cpu-heavy-handlers).

How far this goes depends on your payloads, handlers, hardware and cluster, so measure with your own workload. If the worker processes are not close to a full core each, the client is not the CPU bottleneck. Check the other limits before you rule out more processes: I/O-bound handlers can fill `max_concurrent_jobs` while using little CPU, and another process adds execution slots, as long as the cluster and your downstream services have capacity.

## Run workers in several processes

This script starts one worker process per core. Each process creates its own client:

<!-- snippet-source: examples/multi_process_workers.py | regions: MultiProcessWorkers -->

```python
import asyncio
import multiprocessing
import os
import signal
import sys
from multiprocessing.connection import wait
from multiprocessing.synchronize import Event

from camunda_orchestration_sdk import CamundaAsyncClient, ConnectedJobContext, WorkerConfig

# os.cpu_count() reports the host's cores: in a container with a CPU limit, set this yourself.
PROCESSES = int(os.environ.get("WORKER_PROCESSES") or os.cpu_count() or 1)

async def handle_job(job: ConnectedJobContext) -> dict[str, object]:
    return {"result": "processed"}

async def run_workers(stop: Event) -> None:
    # Create the client here, inside the child process. Never share one between processes.
    async with CamundaAsyncClient() as client:
        worker = client.create_job_worker(
            config=WorkerConfig(job_type="my-service-task", job_timeout_milliseconds=30_000),
            callback=handle_job,
        )
        workers = asyncio.create_task(client.run_workers())
        while True:
            # Wait before checking stop: a task cancelled before it starts skips its cleanup.
            await asyncio.wait({workers}, timeout=0.5)
            if workers.done() or stop.is_set():
                break
        polling = worker.polling_task
        # If polling already ended, run_workers() is closing the workers on its own:
        # cancelling it now would interrupt that cleanup and hide the original error.
        if not workers.done() and not (polling is not None and polling.done()):
            workers.cancel()  # run_workers() closes the workers, then returns
        await workers  # raises if a worker failed

def worker_process(stop: Event) -> None:
    # Ctrl+C reaches every process in the terminal's group. Only the parent acts on it.
    signal.signal(signal.SIGINT, signal.SIG_IGN)
    signal.signal(signal.SIGTERM, signal.SIG_IGN)
    asyncio.run(run_workers(stop))

def main() -> int:
    # Handle SIGTERM (sent by containers and service managers) like Ctrl+C.
    signal.signal(signal.SIGTERM, signal.default_int_handler)

    # "spawn" starts each child with a fresh interpreter, on every platform.
    context = multiprocessing.get_context("spawn")
    stop = context.Event()
    processes = [context.Process(target=worker_process, args=(stop,)) for _ in range(PROCESSES)]
    started = []
    # Hold back stop signals while starting. The children inherit this, so a signal sent to
    # the whole group cannot kill a child before worker_process() ignores it.
    stop_signals = {signal.SIGINT, signal.SIGTERM}
    if sys.platform != "win32":
        signal.pthread_sigmask(signal.SIG_BLOCK, stop_signals)
    try:
        for process in processes:
            process.start()
            started.append(process)
        if sys.platform != "win32":
            signal.pthread_sigmask(signal.SIG_UNBLOCK, stop_signals)
        # Returns when any process exits. Stop the rest and let the supervisor restart us.
        wait([process.sentinel for process in started])
    except KeyboardInterrupt:
        pass
    finally:
        stop.set()
        for process in started:
            process.join()
    return 1 if any(process.exitcode for process in started) else 0

if __name__ == "__main__":
    sys.exit(main())
```

**Shutdown:** on Ctrl+C or `SIGTERM`, the parent sets the `stop` event and waits for every process. Each process stops polling, closes its workers and then closes its client. Async handlers that are still running are cancelled, and their jobs become available again after the job timeout, so handlers must tolerate running a job more than once. If one process exits by itself, the script stops the others and exits, with a non-zero code if any process failed, so that your container platform or service manager can restart it.

**Limits are per process:** each process has its own connection pool, backpressure state and `max_concurrent_jobs`. With 8 processes and `max_concurrent_jobs=10`, up to 80 jobs run at once. Check that the systems your handlers call can take the total. To spread out the first activation requests, set `CAMUNDA_WORKER_STARTUP_JITTER_MAX_SECONDS`.

## Bound bulk operations

To start many process instances or publish many messages, do not send every request at once with a bare `asyncio.gather`. Limit the requests in flight with an `asyncio.Semaphore`. Start at about 25 and change it only if your measurements improve:

<!-- snippet-source: examples/readme.py | regions: ReadmeBoundedConcurrency -->

```python
import asyncio

from camunda_orchestration_sdk import CamundaAsyncClient, ProcessCreationById
from camunda_orchestration_sdk.semantic_types import ProcessDefinitionId

MAX_IN_FLIGHT = 25

async def create_instances(count: int) -> None:
    in_flight = asyncio.Semaphore(MAX_IN_FLIGHT)

    async with CamundaAsyncClient() as client:

        async def create_one() -> None:
            async with in_flight:
                await client.create_process_instance(
                    data=ProcessCreationById(
                        process_definition_id=ProcessDefinitionId("order-process")
                    )
                )

        results = await asyncio.gather(
            *(create_one() for _ in range(count)), return_exceptions=True
        )

    failed = [result for result in results if isinstance(result, BaseException)]
    print(f"{count - len(failed)} created, {len(failed)} failed")

asyncio.run(create_instances(1_000))
```

Keep the limit at or below the pool size; [Connection Pool Tuning](connection-pool-tuning.md) explains how the pool is sized and what happens when it is full. Creating instances is an initiating call, so by default it is not retried on backpressure: see [Initiating calls fail fast on backpressure](backpressure.md#initiating-calls-fail-fast-on-backpressure) for handling the failed ones. If one process at this limit is not fast enough, split the input across several processes.

## Blocking and CPU-heavy handlers

A handler that blocks the event loop also stops the client from polling and completing other jobs. Keep `async` handlers for non-blocking I/O, and choose another [execution strategy](job-workers.md#execution-strategies) for the rest:

- **Blocking I/O** (synchronous HTTP libraries, file access): use `execution_strategy="thread"`.
- **CPU-heavy Python code**: use `execution_strategy="process"`. Threads keep the event loop responsive but share the same core with it under the GIL.

The `"process"` strategy moves only the handler out of the process; the client still runs on one core. It also starts its own pool of up to `max_concurrent_jobs` processes per worker, so if you combine it with several worker processes, lower both numbers to fit the host's cores.
