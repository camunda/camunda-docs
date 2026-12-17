---
id: configuration
title: "Configuration"
sidebar_label: "Configuration"
sidebar_position: 6
mdx:
  format: md
---

# Configuration

:::caution Technical Preview
The PHP SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

## Zero-config from the environment

The client reads the standard `CAMUNDA_*` environment variables and auto-detects the authentication strategy (`NONE`, `BASIC`, `OAUTH`, or `BEARER`).

```php
function readme_zero_config(): void
{
    // Reads CAMUNDA_REST_ADDRESS and auto-detects the auth strategy from the
    // ambient environment (NONE / BASIC / OAUTH / BEARER).
    $client = CamundaClient::fromEnvironment();
}
```

## Programmatic configuration

```php
function readme_programmatic_config(): void
{
    $config = new CamundaConfiguration(
        restAddress: 'https://my-cluster.example.com/v2',
        authStrategy: 'OAUTH',
        clientId: 'my-client-id',
        clientSecret: 'my-client-secret',
    );

    $client = CamundaClient::fromConfiguration($config);
}
```

## Basic auth

```php
function readme_basic_auth(): void
{
    $client = CamundaClient::fromEnvironment([
        'CAMUNDA_AUTH_STRATEGY' => 'BASIC',
        'CAMUNDA_BASIC_AUTH_USERNAME' => 'demo',
        'CAMUNDA_BASIC_AUTH_PASSWORD' => 'demo',
    ]);
}
```

## Static bearer token: connecting to a remote Nano (>= 0.16.0)

Nano 0.16.0 and later listen on loopback only by default. To expose the server on another address, start it with `NANOBPM_API_TOKEN=<token>`; every request from a non-loopback client must then carry `Authorization: Bearer <token>`. Set `CAMUNDA_AUTH_STRATEGY=BEARER` and `CAMUNDA_BEARER_TOKEN` to the same token, and the SDK sends it on every request, including the topology probe. The token is static and never refreshed. If `CAMUNDA_AUTH_STRATEGY` is unset and `CAMUNDA_BEARER_TOKEN` is the only credential set, `BEARER` is selected automatically. `BEARER` without a token is a configuration error when the client is built.

```sh
# Server side: start Nano bound to a non-loopback address with NANOBPM_API_TOKEN=my-nano-api-token
# Client side:
export CAMUNDA_REST_ADDRESS=https://nano.example.com:8080
export CAMUNDA_BEARER_TOKEN=my-nano-api-token
```

```php
function readme_bearer_auth(): void
{
    // Remote Nano (>= 0.16.0) started with NANOBPM_API_TOKEN=<token>: send the same
    // token as a static bearer token. Setting only CAMUNDA_BEARER_TOKEN also selects BEARER.
    $client = CamundaClient::fromEnvironment([
        'CAMUNDA_REST_ADDRESS' => 'https://nano.example.com:8080',
        'CAMUNDA_AUTH_STRATEGY' => 'BEARER',
        'CAMUNDA_BEARER_TOKEN' => 'my-nano-api-token',
    ]);
}
```

## Loading a `.env` file

Set `CAMUNDA_LOAD_ENVFILE=true` to read `.env` in the working directory, or set
it to an explicit path. This optional capability requires
[`vlucas/phpdotenv`](https://packagist.org/packages/vlucas/phpdotenv).

```php
function env_file_client(): CamundaClient
{
    // Set CAMUNDA_LOAD_ENVFILE=true (or a path) before starting PHP. Real
    // environment variables and explicit overrides still take precedence.
    return CamundaClient::fromEnvironment();
}
```

## Mutual TLS

```php
function mtls_client(): CamundaClient
{
    return CamundaClient::fromConfiguration(new CamundaConfiguration(
        restAddress: 'https://my-cluster.example.com/v2',
        authStrategy: 'OAUTH',
        clientId: 'my-client-id',
        clientSecret: 'my-client-secret',
        mtlsCertPath: '/run/secrets/client.crt',
        mtlsKeyPath: '/run/secrets/client.key',
        mtlsCaPath: '/run/secrets/cluster-ca.pem',
    ));
}
```

### Key strength (CNSA 1.0)

For mTLS client keys and private CAs, use **ECDSA P-384 or RSA-3072 and up** (CNSA 1.0).
Chrome stops trusting TLS chains with an ECDSA P-256 CA key from 2027-03-15, so treat
P-256 as deprecated. When the configured client certificate, client key or CA bundle
holds an EC P-256 key or an RSA key under 3072 bits, the SDK raises one `E_USER_WARNING`
naming the key type (silenced by `CAMUNDA_SDK_LOG_LEVEL=error`). It never rejects the
material: the SDK keeps connecting to every Camunda 8 cluster, whatever chain the server
presents, P-256 included. It also deliberately does not pin TLS groups, so the hybrid
post-quantum key exchange `X25519MLKEM768` is negotiated when available (see below).

## Post-quantum TLS

The SDK does not configure TLS groups, curves, cipher suites or protocol versions. Guzzle
uses libcurl, so the TLS library your PHP curl extension is linked against decides what is
negotiated. To negotiate the hybrid post-quantum key exchange `X25519MLKEM768` with a
server that offers it, libcurl must be built against **OpenSSL 3.5 or later** or
**GnuTLS 3.8.9 or later** (GnuTLS 3.8.8 had experimental support). GnuTLS also needs a
build with post-quantum support enabled (through liboqs or leancrypto), so its version
alone does not confirm it. Without a PQ-capable library, libcurl falls back to classical
key exchange.

Check which TLS library your runtime uses:

```sh
php -r 'echo curl_version()["ssl_version"], PHP_EOL;'
```

For example, `OpenSSL/3.5.0` can negotiate the hybrid; `OpenSSL/3.0.13` cannot.

If you supply your own Guzzle client (see below) or pass curl options such as
`CURLOPT_SSL_EC_CURVES`, `CURLOPT_SSL_CIPHER_LIST`, `CURLOPT_SSLVERSION` or Guzzle's
`crypto_method`, you can restrict the key-exchange groups and silently disable
post-quantum TLS. The SDK's own code is checked in CI so that it never pins these.

## Custom Guzzle middleware

```php
function custom_http_client(CamundaConfiguration $configuration): CamundaClient
{
    // Supplying a Guzzle client replaces the SDK-built stack. Add the SDK auth
    // middleware and any proxy, tracing, or mTLS options your application needs.
    $stack = HandlerStack::create();
    $stack->push(new AuthMiddleware(AuthProviderFactory::fromConfiguration($configuration)), 'camunda_auth');

    return CamundaClient::fromConfiguration(
        $configuration,
        new GuzzleClient(['handler' => $stack, 'http_errors' => false]),
    );
}
```

## Retry and backoff

The SDK-built HTTP client retries transient failures with exponential backoff and full jitter. Option names, environment variables and defaults match the JS SDK:

```php
function retry_config_client(): CamundaClient
{
    // Same options and defaults as the JS SDK: 3 attempts, 100 ms base delay, 2 s cap.
    // Equivalent environment variables: CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS,
    // CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS and CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS.
    return CamundaClient::fromConfiguration(new CamundaConfiguration(
        restAddress: 'https://my-cluster.example.com/v2',
        authStrategy: 'NONE',
        httpRetryMaxAttempts: 5,
        httpRetryBaseDelayMs: 200,
        httpRetryMaxDelayMs: 5_000,
    ));
}
```

What is retried:

- **HTTP 429**, always.
- **HTTP 503 and 500 that signal broker backpressure** (problem `title` or, for 500, `detail` containing `RESOURCE_EXHAUSTED`). Any other 500 or 503 is returned after a single request, as before (job commands differ: see below).
- **Connection failures** (no response received), for idempotent methods only (`GET`, `HEAD`, `PUT`, `DELETE`, `OPTIONS`). A transport failure on a `POST` may have happened after the cluster accepted the command, so it is never replayed.

**Initiating calls fail fast on backpressure.** `createProcessInstance`, `createDeployment` (deploy resource), `publishMessage` and `broadcastSignal` start new work, so the SDK does not queue them behind a hidden retry loop. By default a 429 or 503 response is sent **once** and raises `Camunda\Orchestration\Exception\BackpressureException` (an `ApiException`, distinct from `RetryExhaustedException`; `getCode()` is the status, `getAttempts()` is `1`). Your code decides whether and when to try again. Set `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE=on` (or `retryInitiationBackpressure: true` on `CamundaConfiguration`) to retry them with the same `CAMUNDA_SDK_HTTP_RETRY_*` backoff and attempt limit instead; when that budget is spent they still raise `BackpressureException`. Other errors from these calls (including 500) are returned after one request. This follows the shared SDK contract (`initiate.fail-fast` / `initiate.retry-backpressure`, https://github.com/camunda/orchestration-cluster-api-ada/issues/99).

**Job commands** (`completeJob`, `failJob`, `throwJobError`) are not idempotent: if a command was applied but its response was lost, a retry gets `404 Job not found`. They follow one rule, shared by all Camunda SDKs. The HTTP layer retries them only when the server says the command was **not** applied: HTTP 429, any HTTP 503, or a connection failure before the request was sent (connection refused, DNS, TLS handshake). After an **unknown** outcome (504, 502, 500, a read timeout or a connection reset after the request was sent), whether the command is sent again depends on whether it is fenced by a job lease token:

| Command         | Lease token present           | No lease token                                                            |
| --------------- | ----------------------------- | ------------------------------------------------------------------------- |
| `completeJob`   | Retry not-applied and unknown | Retry not-applied and unknown                                             |
| `failJob`       | Retry not-applied and unknown | Retry not-applied only (default); unknown is governed by the switch below |
| `throwJobError` | Retry not-applied and unknown | Same as `failJob`                                                         |

These retries use the same attempt limit and backoff with jitter as other HTTP retries (`CAMUNDA_SDK_HTTP_RETRY_*`). A lease token makes a retry idempotent: if the first attempt landed, the retry is rejected. `completeJob` is always safe to retry, because the handler's side effects are done and complete only reports them; if a retry lands after another worker re-activated the job, that worker gets `404` on its own complete, which is ordinary at-least-once behaviour. A `failJob`/`throwJobError` without a token is different: once the lease has expired, another worker may hold the job, and a late retry would fail it or send the process down the error path while that worker is mid-job.

On a retry, `404` (the first attempt landed, or the job is gone) counts as done and is logged at debug; `409` on a leased command (the job was re-activated, so the token is stale) counts as done and is logged at info. Neither is an error. When the retries are exhausted, `JobWorker` does **not** send a `failJob` (the cluster is unreachable, so it would fail the same way). It logs one warning ("job <key>: <command> outcome unknown after N attempts; the job may have completed, otherwise it will time out and be re-activated") and carries on with the next job. A `failJob` is only ever sent for an error thrown by the handler's own code, never for a failure of a job command. A `404` on a first attempt is logged as a warning ("job not found (already completed, failed or timed out)"), without a stack trace, and is still reported as a failed action. Warnings go to the `logger` (a PSR-3 `LoggerInterface`) passed in `JobWorkerOptions`, or to `error_log()` when none is set.

**The unfenced fail/throwError switch.** `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED` (or the same key passed to `CamundaClient::fromEnvironment([...])`, or `unfencedFailAndError` on `JobWorkerOptions`) takes two values. `off` (the default) never retries a `failJob`/`throwJobError` without a lease token after an unknown outcome. `within-lease` retries it, but only while this worker can still hold the job's lease: retries stop at the job's `deadline` minus `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` (default 2000; `leaseMarginMs` on `JobWorkerOptions`). The trade-off: before the deadline no other worker can hold the job, so a retry that lands only brings the job's next attempt forward, while after the deadline a late retry could hit another worker's activation; `within-lease` takes the benefit and stops before the risk. Precedence: the worker option, then the client configuration, then the environment, then `off`.

Jobs activated without `withLease` are unfenced, so the default leaves their `failJob` behaviour unchanged. To fence them, pass `withLease: true` in `JobWorkerOptions` (Camunda 8.10+): the worker then sends the job's `jobLeaseToken` on every complete, fail and throw-error command, as does the `JobActionClient` returned by `$client->jobActions($job)` for jobs you activate yourself. A leased job rejects commands without the token, so when you send a job command by key, set `jobLeaseToken` on the request. In every case a job may be handled more than once (at-least-once delivery), so **handlers must be idempotent**.

The wait before retry `n + 1` is a random value between 0 and `min(CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS * 2^(n-1), CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS)`. When the response carries a usable `Retry-After` header the wait is raised to at least that value (bounded at 60 seconds). Set `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS=1` to disable retry.

When every attempt fails, the SDK throws `RetryExhaustedException`, a subclass of `ApiException`. `getCode()` is the HTTP status of the final attempt (`0` if the final attempt received no response), the response headers and body are those of the final response, and `getAttempts()` reports how many requests were sent:

```php
function retry_exhausted(CamundaClient $client): void
{
    try {
        $client->completeJob('2251799813686200');
    } catch (RetryExhaustedException $e) {
        // The final status (429 here) and the number of requests actually sent.
        error_log(sprintf('gave up with HTTP %d after %d attempts', $e->getCode(), $e->getAttempts()));
    }
}
```

Notes:

- **Job activation is not retried inside the long poll.** `JobWorker` activation requests (`POST /jobs/activation`) are sent exactly once; a failed activation surfaces to the worker loop as it always has. Retrying inside a long poll would hold it open for several times its request timeout.
- **A Guzzle client you supply is not modified.** Retry is part of the SDK-built client only. Push `RetryMiddleware` onto your own handler stack to get the same behaviour:

```php
function custom_http_client_with_retry(CamundaConfiguration $configuration): CamundaClient
{
    // A client you supply is not wrapped by the SDK: push the retry middleware yourself
    // if you want the same behaviour.
    $stack = HandlerStack::create();
    // Push retry before auth so that every attempt picks up a fresh auth header.
    $stack->push(new RetryMiddleware(maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 2_000), 'camunda_retry');
    $stack->push(new AuthMiddleware(AuthProviderFactory::fromConfiguration($configuration)), 'camunda_auth');

    return CamundaClient::fromConfiguration(
        $configuration,
        new GuzzleClient(['handler' => $stack, 'http_errors' => false]),
    );
}
```

## Credentials in debug output

`CamundaConfiguration` redacts `clientSecret`, `basicAuthPassword`, `bearerToken` and `mtlsKeyPassphrase` on the debug surfaces PHP lets an object intercept: `var_dump()` and `print_r()`, which both honour `__debugInfo()`, and `json_encode()`, which uses the configuration's `JsonSerializable` implementation. A credential that is set shows as `***`; one that is not set stays `null`. `CamundaClient` and `CamundaAsyncClient` do the same on `var_dump()` and `print_r()` and additionally summarise their Guzzle client by class name, because its options carry the mTLS key passphrase. The clients have no public properties, so `json_encode()` of a client contains no credentials either. Reading `$config->clientSecret` in your own code still returns the real value.

Two surfaces are exceptions, and **both still print credentials**:

- `var_export()` builds a `__set_state()` literal from the object's properties with no hook to intercept, and it exports private and protected properties just the same, so no change of property visibility would alter that.
- Symfony's VarDumper does not use `__debugInfo()` as the source of the values it shows: it dumps the object's real properties (checked with `symfony/var-dumper` 7.4, where `$config->clientSecret` appears in clear text next to the redacted debug view). That covers Symfony's `dump()` and `dd()` and Laravel's `dump()` and `dd()`, which are built on it, so debug pages and error screens that use them can show a credential.

Do not pass a configuration or client object to either, and keep their output out of log context.

## Supported environment variables

| Variable                                    | Default                                      | Description                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CAMUNDA_REST_ADDRESS`                      | `http://localhost:8080/v2`                   | Cluster REST endpoint. `/v2` is appended automatically when absent.                                                                                                                                                                                                                                                                                                                         |
| `ZEEBE_REST_ADDRESS`                        | —                                            | Legacy alias for `CAMUNDA_REST_ADDRESS` (used only when the latter is unset).                                                                                                                                                                                                                                                                                                               |
| `CAMUNDA_AUTH_STRATEGY`                     | —                                            | `NONE`, `BASIC`, `OAUTH`, or `BEARER`. Auto-detected from the supplied credentials when unset (`BEARER` only when `CAMUNDA_BEARER_TOKEN` is the sole credential set).                                                                                                                                                                                                                       |
| `CAMUNDA_CLIENT_ID`                         | —                                            | OAuth client id.                                                                                                                                                                                                                                                                                                                                                                            |
| `CAMUNDA_CLIENT_SECRET`                     | —                                            | OAuth client secret.                                                                                                                                                                                                                                                                                                                                                                        |
| `CAMUNDA_CLIENT_AUTH_CLIENTID`              | —                                            | Legacy alias for `CAMUNDA_CLIENT_ID`.                                                                                                                                                                                                                                                                                                                                                       |
| `CAMUNDA_CLIENT_AUTH_CLIENTSECRET`          | —                                            | Legacy alias for `CAMUNDA_CLIENT_SECRET`.                                                                                                                                                                                                                                                                                                                                                   |
| `CAMUNDA_OAUTH_URL`                         | `https://login.cloud.camunda.io/oauth/token` | OAuth token endpoint.                                                                                                                                                                                                                                                                                                                                                                       |
| `CAMUNDA_TOKEN_AUDIENCE`                    | `zeebe.camunda.io`                           | OAuth token audience.                                                                                                                                                                                                                                                                                                                                                                       |
| `CAMUNDA_BASIC_AUTH_USERNAME`               | —                                            | Basic-auth username.                                                                                                                                                                                                                                                                                                                                                                        |
| `CAMUNDA_BASIC_AUTH_PASSWORD`               | —                                            | Basic-auth password.                                                                                                                                                                                                                                                                                                                                                                        |
| `CAMUNDA_BEARER_TOKEN`                      | —                                            | Static bearer token sent as `Authorization: Bearer <token>` on every request when `CAMUNDA_AUTH_STRATEGY=BEARER` (e.g. a remote Nano server's `NANOBPM_API_TOKEN`). Never refreshed. Redacted in configuration dumps.                                                                                                                                                                       |
| `CAMUNDA_TENANT_ID`                         | —                                            | Default tenant id applied to tenant-scoped commands when the caller passes none (`<default>` when unset).                                                                                                                                                                                                                                                                                   |
| `CAMUNDA_TENANT_IDS`                        | —                                            | Comma-separated default tenant ids (e.g. for job activation).                                                                                                                                                                                                                                                                                                                               |
| `CAMUNDA_SDK_LOG_LEVEL`                     | `warn`                                       | SDK log level (`error`, `warn`, `info`, `debug`).                                                                                                                                                                                                                                                                                                                                           |
| `CAMUNDA_WORKER_MAX_CONCURRENT_JOBS`        | `32`                                         | Default maximum number of jobs a worker activates at once.                                                                                                                                                                                                                                                                                                                                  |
| `CAMUNDA_WORKER_TIMEOUT`                    | `60000`                                      | Default job activation timeout, in milliseconds.                                                                                                                                                                                                                                                                                                                                            |
| `CAMUNDA_WORKER_REQUEST_TIMEOUT`            | `10000`                                      | Default long-poll request timeout, in milliseconds.                                                                                                                                                                                                                                                                                                                                         |
| `CAMUNDA_WORKER_NAME`                       | —                                            | Default worker name reported when activating jobs.                                                                                                                                                                                                                                                                                                                                          |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_ATTEMPTS`       | `3`                                          | Maximum total HTTP attempts (including the first) for transient failures: 429, broker backpressure (`RESOURCE_EXHAUSTED` on 500/503) and, for idempotent methods, connection failures. `1` disables retry. Applies to the SDK-built HTTP client only; the job-activation long poll is never retried.                                                                                        |
| `CAMUNDA_SDK_HTTP_RETRY_BASE_DELAY_MS`      | `100`                                        | Base delay in milliseconds for exponential backoff with full jitter between HTTP retries. A `Retry-After` header raises the wait to at least the server value (capped at 60 seconds).                                                                                                                                                                                                       |
| `CAMUNDA_SDK_HTTP_RETRY_MAX_DELAY_MS`       | `2000`                                       | Maximum delay cap in milliseconds for HTTP retry backoff.                                                                                                                                                                                                                                                                                                                                   |
| `CAMUNDA_JOB_COMMAND_RETRY_UNFENCED`        | `off`                                        | Whether `failJob`/`throwError` without a job lease token are retried after an unknown outcome (504, timeout, reset after send). `off`: never. `within-lease`: only until the job deadline minus `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS`. Leased commands and `completeJob` are always retried. A job worker option overrides it.                                                        |
| `CAMUNDA_JOB_COMMAND_RETRY_LEASE_MARGIN_MS` | `2000`                                       | Safety margin in milliseconds before the job deadline at which `within-lease` retries stop.                                                                                                                                                                                                                                                                                                 |
| `CAMUNDA_SDK_INITIATION_RETRY_BACKPRESSURE` | `off`                                        | Whether initiating calls (`createProcessInstance`, `deployResource`, `publishMessage`, `broadcastSignal`) are retried on HTTP 429 / 503. `off`: they are sent once and raise `BackpressureException`, so the SDK never queues work on the producer path. `on`: they are retried with the `CAMUNDA_SDK_HTTP_RETRY_*` backoff and budget, and raise `BackpressureException` when it is spent. |
| `CAMUNDA_MTLS_CERT_PATH`                    | —                                            | Path to the client certificate for mutual TLS. Use ECDSA P-384 or RSA-3072+ keys (CNSA 1.0); P-256 or RSA under 3072 bits logs a warning but still connects.                                                                                                                                                                                                                                |
| `CAMUNDA_MTLS_KEY_PATH`                     | —                                            | Path to the client private key for mutual TLS. Use ECDSA P-384 or RSA-3072+ (CNSA 1.0).                                                                                                                                                                                                                                                                                                     |
| `CAMUNDA_MTLS_CA_PATH`                      | —                                            | Path to the CA bundle used to verify the server certificate. For a private CA use ECDSA P-384 or RSA-3072+ (Chrome distrusts P-256 CA keys from 2027-03-15); the SDK still accepts any chain.                                                                                                                                                                                               |
| `CAMUNDA_MTLS_KEY_PASSPHRASE`               | —                                            | Passphrase protecting the mTLS client key, if any.                                                                                                                                                                                                                                                                                                                                          |
| `CAMUNDA_LOAD_ENVFILE`                      | —                                            | Load configuration from a `.env` file. Set to `true` or a file path.                                                                                                                                                                                                                                                                                                                        |
