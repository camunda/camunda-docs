---
id: authentication
title: "Authentication"
sidebar_label: "Authentication"
sidebar_position: 7
mdx:
  format: md
---

# Authentication

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

The strategy is chosen by `CAMUNDA_AUTH_STRATEGY`. When it is unset, it is inferred: OAuth
credentials select `OAUTH`, otherwise a `CAMUNDA_BEARER_TOKEN` alone selects `BEARER`,
otherwise `NONE`.

| Strategy | Required configuration                                                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `OAUTH`  | `CAMUNDA_CLIENT_ID`, `CAMUNDA_CLIENT_SECRET`, `CAMUNDA_OAUTH_URL`, optional `CAMUNDA_TOKEN_AUDIENCE`, `CAMUNDA_OAUTH_SCOPE` |
| `BASIC`  | `CAMUNDA_BASIC_AUTH_USERNAME`, `CAMUNDA_BASIC_AUTH_PASSWORD`                                                                |
| `BEARER` | `CAMUNDA_BEARER_TOKEN` (a static token; never refreshed)                                                                    |
| `NONE`   | — (local development)                                                                                                       |

OAuth uses the client-credentials grant. Tokens are cached in memory and refreshed shortly
before expiry.

`BEARER` sends `Authorization: Bearer <CAMUNDA_BEARER_TOKEN>` on every request: all REST
operations, the `/v2/topology` capability probe and the Falcon WebSocket upgrade. Selecting
it without a token fails client construction. The token is redacted from `Debug` output.

## Connecting to a remote Nano (>= 0.16.0)

Nano 0.16.0 listens on loopback only by default. To bind to another address the server
needs `NANOBPM_API_TOKEN`, and every non-loopback request must then carry that token as a
bearer token. The server rejects tokens shorter than 32 characters, so generate a random
one, start the server with it, and give the SDK the same value:

```sh
TOKEN=$(openssl rand -hex 32)   # 64 characters; share it with the client securely
# server
export NANOBPM_API_TOKEN="$TOKEN"   # then start the Nano server, bound beyond loopback
# client
export CAMUNDA_REST_ADDRESS=http://nano.internal:8080
export CAMUNDA_AUTH_STRATEGY=BEARER   # optional: inferred from the token alone
export CAMUNDA_BEARER_TOKEN="$TOKEN"
```

```rust
use camunda_orchestration_sdk::{CamundaClient, CamundaOptions};

// The same value the server was started with as NANOBPM_API_TOKEN.
let token = std::env::var("CAMUNDA_BEARER_TOKEN")?;
let client = CamundaClient::new(
    CamundaOptions::new()
        .with("CAMUNDA_REST_ADDRESS", "http://nano.internal:8080")
        .with("CAMUNDA_AUTH_STRATEGY", "BEARER")
        .with("CAMUNDA_BEARER_TOKEN", token),
)?;
```

If you pass your own HTTP client with `CamundaOptions::with_http_client`, operations that
the API marks unauthenticated (such as `/status`) are sent without the token; add it as a
default header on that client.
