---
id: authentication
title: Authentication
sidebar_label: Authentication
sidebar_position: 8
mdx:
  format: md
---

# Authentication

The SDK supports four authentication strategies, controlled by `CAMUNDA_AUTH_STRATEGY`:

| Strategy | When to use                                                  |
| -------- | ------------------------------------------------------------ |
| `NONE`   | Local development with unauthenticated Camunda (default)     |
| `OAUTH`  | Camunda SaaS or any OAuth 2.0 Client Credentials endpoint    |
| `BASIC`  | Self-Managed Camunda with Basic auth (username/password)     |
| `BEARER` | A static bearer token, e.g. a remote Nano server (>= 0.16.0) |

## Auto-detection

If you omit `CAMUNDA_AUTH_STRATEGY`, the SDK infers it from the credentials you provide:

- Only `CAMUNDA_CLIENT_ID` + `CAMUNDA_CLIENT_SECRET` → **OAUTH**
- Only `CAMUNDA_BASIC_AUTH_USERNAME` + `CAMUNDA_BASIC_AUTH_PASSWORD` → **BASIC**
- Only `CAMUNDA_BEARER_TOKEN` → **BEARER** (OAuth and Basic credentials take precedence)
- No credentials → **NONE**
- Both OAuth and Basic credentials present → **error** (set `CAMUNDA_AUTH_STRATEGY` explicitly)

## OAuth 2.0

```bash
CAMUNDA_REST_ADDRESS=https://cluster.example/v2
CAMUNDA_AUTH_STRATEGY=OAUTH
CAMUNDA_CLIENT_ID=your-client-id
CAMUNDA_CLIENT_SECRET=your-client-secret
# Optional:
# CAMUNDA_OAUTH_URL=https://login.cloud.camunda.io/oauth/token
# CAMUNDA_TOKEN_AUDIENCE=zeebe.camunda.io
```

## Basic authentication

```bash
CAMUNDA_REST_ADDRESS=http://localhost:8080/v2
CAMUNDA_AUTH_STRATEGY=BASIC
CAMUNDA_BASIC_AUTH_USERNAME=your-username
CAMUNDA_BASIC_AUTH_PASSWORD=your-password
```

Or programmatically:

<!-- snippet-source: examples/readme.py | regions: ReadmeBasicAuth -->

```python
from camunda_orchestration_sdk import CamundaClient

client = CamundaClient(
    configuration={
        "CAMUNDA_REST_ADDRESS": "http://localhost:8080/v2",
        "CAMUNDA_AUTH_STRATEGY": "BASIC",
        "CAMUNDA_BASIC_AUTH_USERNAME": "your-username",
        "CAMUNDA_BASIC_AUTH_PASSWORD": "your-password",
    }
)
```

## Static bearer token (connecting to a remote Nano >= 0.16.0)

With `BEARER`, every request carries `Authorization: Bearer <token>`. The token is sent as-is and never refreshed. `CAMUNDA_BEARER_TOKEN` is a secret: it is hidden from the configuration's `repr`/`str` and from resolver validation errors, but `model_dump()` / `model_dump_json()` still return it in plaintext, so never log serialized configuration. Choosing `BEARER` without a token fails at client construction.

Nano 0.16.0 and later listen on loopback only. To accept remote clients, the server needs both an explicit non-loopback bind (`NANOBPM_LISTEN` or `--listen-all`) and an API token of at least 32 characters in `NANOBPM_API_TOKEN`, which it then requires from every non-loopback client. On the Nano server host:

```bash
export NANOBPM_API_TOKEN=$(openssl rand -hex 32)   # keep this value; the SDK needs it
export NANOBPM_LISTEN=0.0.0.0                      # IP only, no port; or start Nano with --listen-all
```

and give the same token to the SDK:

```bash
CAMUNDA_REST_ADDRESS=http://nano.example:8080/v2
CAMUNDA_AUTH_STRATEGY=BEARER
CAMUNDA_BEARER_TOKEN=<the same 64-character token>
```

Or programmatically:

<!-- snippet-source: examples/readme.py | regions: ReadmeBearerAuth -->

```python
import os

from camunda_orchestration_sdk import CamundaClient

client = CamundaClient(
    configuration={
        "CAMUNDA_REST_ADDRESS": "http://nano.example:8080/v2",
        "CAMUNDA_AUTH_STRATEGY": "BEARER",
        "CAMUNDA_BEARER_TOKEN": os.environ["NANOBPM_API_TOKEN"],
    }
)
```
