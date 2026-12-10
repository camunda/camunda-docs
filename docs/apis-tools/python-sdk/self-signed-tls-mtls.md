---
id: self-signed-tls-mtls
title: Self-signed TLS / mTLS
sidebar_label: Self-signed TLS / mTLS
sidebar_position: 9
mdx:
  format: md
---

# Self-signed TLS / mTLS

The SDK supports custom TLS certificates via environment variables. This is useful for:

- **Self-signed server certificates** — trust a CA that signed your server's certificate, without presenting a client identity.
- **Mutual TLS (mTLS)** — present a client certificate and key to prove the client's identity.
- **Both** — trust a custom CA _and_ present client credentials.

## Trusting a self-signed server certificate

Set only the CA certificate to trust the server's self-signed certificate:

```bash
# Path to PEM file:
CAMUNDA_MTLS_CA_PATH=/path/to/ca.pem

# Or inline PEM:
CAMUNDA_MTLS_CA="-----BEGIN CERTIFICATE-----\n..."
```

## Mutual TLS (client certificate)

To present a client certificate for mutual TLS, provide both the certificate and private key:

```bash
CAMUNDA_MTLS_CERT_PATH=/path/to/client.crt
CAMUNDA_MTLS_KEY_PATH=/path/to/client.key

# Optional — passphrase if the key is encrypted:
# CAMUNDA_MTLS_KEY_PASSPHRASE=secret
```

## Full mTLS with custom CA

Combine a custom CA with client credentials:

```bash
CAMUNDA_MTLS_CA_PATH=/path/to/ca.pem
CAMUNDA_MTLS_CERT_PATH=/path/to/client.crt
CAMUNDA_MTLS_KEY_PATH=/path/to/client.key
```

Inline PEM values (`CAMUNDA_MTLS_CERT`, `CAMUNDA_MTLS_KEY`, `CAMUNDA_MTLS_CA`) take precedence over their `_PATH` counterparts.

No code changes are needed — the SDK picks up TLS configuration from environment variables automatically:

<!-- snippet-exempt: trivial env-var usage illustration -->

```python
from camunda_orchestration_sdk import CamundaClient

client = CamundaClient()  # TLS configured from env vars
```

## Post-quantum TLS

The SDK does not pin TLS versions, key-exchange groups, curves or cipher suites. It uses Python's `ssl` module (through httpx), which uses the OpenSSL library your Python interpreter is linked against. Whether a connection can use the post-quantum hybrid key exchange **X25519MLKEM768** therefore depends on that OpenSSL build, not on the Python or SDK version:

- **OpenSSL 3.5 or later**: offers X25519MLKEM768 by default. The hybrid is used when the server supports it too.
- **OpenSSL older than 3.5, or LibreSSL**: classical key exchange only.

Check the OpenSSL your interpreter uses:

```bash
python -c "import ssl; print(ssl.OPENSSL_VERSION)"
```

Some Python builds bundle their own OpenSSL (for example python.org installers); others use the operating system's. If the reported version is below 3.5, use a Python build or base image linked against OpenSSL 3.5+.

If you pass your own `httpx` client, transport or `ssl.SSLContext`, or call `set_ciphers()` / `set_ecdh_curve()` / set `minimum_version` / `maximum_version`, you can restrict or disable the post-quantum key exchange. Leave the defaults alone to keep it.

When the linked OpenSSL is older than 3.5 (or is LibreSSL), the client logs a one-time debug message saying that only classical key exchange is available.

## Key strength for mTLS and private CAs (CNSA 1.0)

For client keys and private CAs, use **ECDSA P-384** or **RSA-3072 or larger** (CNSA 1.0). Google Chrome stops trusting TLS chains that contain an ECDSA P-256 CA key from 2027-03-15, so treat P-256 as a legacy choice for new material.

- If the configured `CAMUNDA_MTLS_*` certificates use an EC P-256 key or an RSA key shorter than 3072 bits, the client logs **one warning** naming the key type. The material is still used; nothing is rejected.
- The SDK does not restrict server certificate chains: it keeps connecting to every Camunda 8 cluster (SaaS and Self-Managed), including chains with P-256 keys.
- The SDK deliberately does not pin TLS groups, ciphers or versions, so the hybrid post-quantum key exchange X25519MLKEM768 is negotiated when both sides support it.

## Disabling certificate verification

Passing `verify_ssl=False` disables all certificate checks. The client honours it but logs a warning, because the connection can then be intercepted. To trust a private or self-signed CA, set `CAMUNDA_MTLS_CA` / `CAMUNDA_MTLS_CA_PATH` instead.
