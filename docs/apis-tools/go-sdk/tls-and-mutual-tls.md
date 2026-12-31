---
id: tls-and-mutual-tls
title: "TLS and mutual TLS"
sidebar_label: "TLS and mutual TLS"
sidebar_position: 8
mdx:
  format: md
---

# TLS and mutual TLS

:::caution Technical Preview
The Go SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

TLS is derived from the scheme of `CAMUNDA_REST_ADDRESS`. Mutual TLS and custom
certificate authorities — for a Self-Managed cluster behind a private CA, or one
requiring client certificates — are configured by environment variable. Inline
PEM values take precedence over the corresponding `*_PATH` file locations.

| Variable                      | Description                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `CAMUNDA_MTLS_CERT`           | Inline client certificate PEM.                                                                                 |
| `CAMUNDA_MTLS_KEY`            | Inline client private key PEM.                                                                                 |
| `CAMUNDA_MTLS_CA`             | Inline CA certificate PEM for verifying the server.                                                            |
| `CAMUNDA_MTLS_CERT_PATH`      | Path to the client certificate PEM.                                                                            |
| `CAMUNDA_MTLS_KEY_PATH`       | Path to the client private key PEM.                                                                            |
| `CAMUNDA_MTLS_CA_PATH`        | Path to the CA certificate PEM.                                                                                |
| `CAMUNDA_MTLS_KEY_PASSPHRASE` | Recognized but **not supported yet** — setting it fails client construction. Supply an unencrypted client key. |

The same material is applied to the REST transport, the OAuth token request,
the gRPC streaming worker and the Falcon command stream, so a single
configuration covers every connection the SDK opens.

## Key strength (CNSA 1.0)

For mTLS client keys and private CAs, use **ECDSA P-384 or RSA-3072 and up**
(CNSA 1.0). Google Chrome stops trusting chains with an ECDSA P-256 CA key from
2027-03-15, so treat P-256 as legacy. The SDK does not enforce this: it
connects to every Camunda 8 cluster whatever chain the server presents, P-256
included. When the material you configure contains an EC P-256 key or an RSA key
under 3072 bits, the client logs one warning naming the key types at
construction and carries on.

The SDK deliberately does not pin key-exchange groups, cipher suites or TLS
versions, so the hybrid post-quantum key exchange X25519MLKEM768 is negotiated
whenever the server supports it (see below).

## Post-quantum TLS

The SDK negotiates the hybrid post-quantum key exchange **X25519MLKEM768**
(ML-KEM-768 combined with X25519) by default whenever the server supports it.
It comes from Go's `crypto/tls`, which enables it by default from Go 1.24; this
module requires Go 1.26, so no extra configuration is needed. The SDK never
pins TLS key-exchange groups (`CurvePreferences`), cipher suites or a maximum
TLS version on the configurations it builds, and a test guards against that.

Requirements:

- TLS 1.3 on both sides (the hybrid exists only in TLS 1.3), and a server or
  TLS-terminating proxy that supports `X25519MLKEM768`. Otherwise the handshake
  falls back to classical X25519.
- Do not disable it with `GODEBUG=tlsmlkem=0`.

To check, connect to your endpoint with a Go 1.24+ client and inspect the
negotiated group — `tls.ConnectionState.CurveID` is `tls.X25519MLKEM768`
(Go 1.25+) — or run `openssl s_client -connect host:443 -groups X25519MLKEM768`
(OpenSSL 3.5+) and look for `Negotiated TLS1.3 group: X25519MLKEM768`.

If you supply your own client or transport (`WithHTTPClient`,
`WithTransport`), its TLS configuration is used as-is. Setting
`CurvePreferences` without `tls.X25519MLKEM768`, or `MaxVersion:
tls.VersionTLS12`, there disables the post-quantum key exchange.
