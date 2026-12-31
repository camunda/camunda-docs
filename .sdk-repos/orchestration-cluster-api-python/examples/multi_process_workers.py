"""Run job workers in several processes, one client per process.

Synced into README.md ("Scaling Throughput") by scripts/sync-readme-snippets.py. This is
a complete script rather than a region in examples/readme.py because ``multiprocessing``
needs module-level functions and a ``__main__`` guard:

    python examples/multi_process_workers.py
"""

# region MultiProcessWorkers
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
# endregion MultiProcessWorkers
