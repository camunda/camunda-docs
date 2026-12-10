---
id: authentication
title: "Authentication"
sidebar_label: "Authentication"
sidebar_position: 6
mdx:
  format: md
---

# Authentication

- **OAuth** — Automatic token management with singleflight refresh, caching, and retry
- **Basic** — HTTP Basic Authentication
- **Bearer** — Static bearer token (`CAMUNDA_BEARER_TOKEN`), sent unchanged on every request; no refresh
- **None** — No authentication (local development)

Auth strategy is auto-detected from environment variables when not explicitly set: complete OAuth settings select `OAUTH`; otherwise a `CAMUNDA_BEARER_TOKEN` alone selects `BEARER`. `BEARER` without a token is a configuration error at client construction.

## Connecting to a remote Nano (>= 0.16.0)

Nano 0.16.0 and later only accept non-loopback connections when the server is started with `NANOBPM_API_TOKEN`, and every remote request must then present that token as a bearer token:

```bash
# Server side
NANOBPM_API_TOKEN=my-secret-token nano ...

# Client side
export CAMUNDA_REST_ADDRESS=http://nano-host:8080
export CAMUNDA_AUTH_STRATEGY=BEARER   # optional: inferred when only the token is set
export CAMUNDA_BEARER_TOKEN=my-secret-token
```
