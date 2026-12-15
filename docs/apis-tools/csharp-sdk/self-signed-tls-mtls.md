---
id: self-signed-tls-mtls
title: "Self-signed TLS / mTLS"
sidebar_label: "Self-signed TLS / mTLS"
sidebar_position: 7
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

Inline PEM values (`CAMUNDA_MTLS_CERT`, `CAMUNDA_MTLS_KEY`, `CAMUNDA_MTLS_CA`) take precedence over their `_PATH` counterparts. TLS is applied to all outbound calls, including OAuth token requests.

Certificates are read once per client, not per request: the API connection reads them when the client is created, and the OAuth token connection reads them the first time a token is fetched and then reuses that connection. After rotating a certificate or key on disk, create a new client (and dispose the old one) to pick it up.

## Certificate revocation (opt-in)

When a custom CA is configured, the SDK does not check certificate revocation by default (`CAMUNDA_MTLS_REVOCATION_MODE=nocheck`), so private CAs without CRL or OCSP endpoints keep working. To opt in, set `CAMUNDA_MTLS_REVOCATION_MODE=online` (fetch CRL/OCSP over the network) or `offline` (use only cached revocation data), or pass the same key in code through `CamundaOptions.Config` (for example `Config = new Dictionary<string, string> { ["CAMUNDA_MTLS_REVOCATION_MODE"] = "online" }`). With `online`, revocation is also checked for server chains trusted by the system store.

## Key strength recommendations (CNSA 1.0)

For client keys and private CAs, use **ECDSA P-384** or **RSA-3072 and above**, as recommended by CNSA 1.0. Google Chrome stops trusting TLS chains that contain an ECDSA P-256 CA key from **2027-03-15**, and P-256 should be treated as near its end of life. The SDK keeps working with P-256 and RSA-2048 material: when the configured client certificate or CA uses an EC P-256 key or an RSA key under 3072 bits, it logs one warning naming the key type and carries on. It never rejects such material, and it connects to any server chain the platform trusts, P-256 included.

The SDK deliberately does not pin TLS versions, cipher suites or key-exchange groups, so hybrid post-quantum key exchange (X25519MLKEM768) is negotiated whenever the platform and server support it (see [Post-quantum TLS](#post-quantum-tls)).

No code changes are needed — the SDK picks up TLS configuration from environment variables automatically:

<!-- snippet-exempt: trivial env-var usage illustration -->

```csharp
using Camunda.Orchestration.Sdk;

var client = CamundaClient.Create(); // TLS configured from env vars
```

## Post-quantum TLS

The SDK does not choose TLS versions, cipher suites, curves or key-exchange groups. It uses the .NET defaults (`SslStream`), which hand these decisions to the operating system's TLS stack. Whether the connection can use the hybrid post-quantum key exchange **X25519MLKEM768** therefore depends on the platform (and on the server offering it):

| Platform   | TLS stack used by .NET            | X25519MLKEM768 support                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linux      | OpenSSL (system library)          | Yes with OpenSSL **3.5 or later** (on by default). Older OpenSSL: classical key exchange only.                                                                                                                                                                                                                                                                                                                                                                               |
| Windows    | SChannel                          | **Not by default.** At the time of writing, SChannel supports ML-KEM hybrid groups only in specific Windows Insider Preview builds, and they are disabled by default and must be enabled explicitly (see Microsoft's [TLS supported groups in Windows 11 24H2 and later](https://learn.microsoft.com/en-us/windows/win32/secauthn/tls-supported-groups-in-windows-11-24h2-and-later)). An updated Windows 11 / Server 2025 installation does not negotiate it automatically. |
| macOS      | Apple Network/Security frameworks | **Unconfirmed.** Not verified for .NET `SslStream`.                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Containers | The image's OpenSSL               | Use a base image that ships OpenSSL 3.5+ (check with `openssl version`).                                                                                                                                                                                                                                                                                                                                                                                                     |

**How to check:**

- Linux / containers: `openssl version` should report 3.5 or later. To see what your endpoint negotiates, run `openssl s_client -connect <host>:443 -groups X25519MLKEM768 </dev/null 2>/dev/null | grep -i "group"`. It should print `X25519MLKEM768`.
- Any platform: capture the handshake (e.g. with Wireshark) and look at the key-share group in the ServerHello.

**Custom HTTP clients or TLS settings:** you can still pass your own handler (`CamundaOptions.HttpMessageHandler`) or TLS options. If you set `SslProtocols`, a `CipherSuitesPolicy`, or otherwise restrict versions, ciphers or groups, you may disable the post-quantum hybrid. Leave them at the defaults unless you need to restrict them.

A unit test (`PostQuantumTlsGuardTests`) fails if SDK code pins TLS versions, cipher suites or key-exchange groups.
