---
id: tls-backends-and-post-quantum-tls
title: "TLS backends and post-quantum TLS"
sidebar_label: "TLS backends and post-quantum TLS"
sidebar_position: 4
mdx:
  format: md
---

# TLS backends and post-quantum TLS

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

The SDK talks HTTPS through `reqwest`. The TLS backend is a crate feature:

| Feature                | Backend                                                                             | Post-quantum key exchange                                        |
| ---------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `rustls` (**default**) | rustls 0.23 with the aws-lc-rs crypto provider                                      | Yes, on every platform: X25519MLKEM768 is offered and preferred. |
| `native-tls` (opt-in)  | The platform library: OpenSSL (Linux), Secure Transport (macOS), SChannel (Windows) | Not guaranteed: depends on the platform library (see below).     |

To use the platform TLS library instead:

```toml
[dependencies]
camunda-orchestration-sdk = { version = "11", default-features = false, features = ["native-tls"] }
```

## Post-quantum TLS

With the default `rustls` feature the client offers the hybrid key exchange
**X25519MLKEM768** (X25519 combined with ML-KEM-768) first, falling back to the classical
groups of the aws-lc-rs provider's defaults when the server does not support it. Nothing needs to be configured: the
server picks the hybrid group if it supports it. Building the default feature needs a C
compiler and CMake for aws-lc-sys (prebuilt NASM is used on Windows).

With `native-tls`, the hybrid is negotiated only if the platform library supports it and
enables it by default — for example OpenSSL 3.5 or later on Linux. Older OpenSSL, Secure
Transport and SChannel negotiate classical key exchange only.
The SDK gives **no post-quantum, curve or key-exchange guarantees** with `native-tls`:
what is negotiated is entirely the platform library's choice.

## Certificate and key guidance (CNSA 1.0)

For mTLS client keys (`CAMUNDA_MTLS_CERT` / `CAMUNDA_MTLS_KEY`) and private CAs
(`CAMUNDA_MTLS_CA`), use **ECDSA P-384 or RSA-3072 and up** (CNSA 1.0). Google Chrome stops
trusting TLS chains with an ECDSA P-256 CA key from 2027-03-15, so treat P-256 as
end-of-life for new material.

This is guidance only; the SDK's behaviour does not change:

- It keeps connecting to every Camunda 8 cluster (SaaS and Self-Managed) whatever chain
  the server presents, P-256 included.
- When the client key you supply is EC P-256 or RSA under 3072 bits, the SDK logs one
  warning naming the key type, and still uses the key. It never rejects it.
- The SDK deliberately does not pin key-exchange groups, curves or cipher suites, so the
  hybrid post-quantum key exchange (X25519MLKEM768) is negotiated whenever the server
  supports it.

**How to check.** Against a server that supports ML-KEM (for example OpenSSL 3.5+:
`openssl s_server -groups X25519MLKEM768 ...`), the server's handshake log shows the
negotiated group. From the server side, rustls reports it with
`ServerConnection::negotiated_key_exchange_group()` — that is what the SDK's own test
(`tests/pq_tls.rs`) asserts. Run `cargo tree -i aws-lc-rs` in your project to confirm the
default backend is linked, and `cargo tree -i ring` to confirm it is not mixed with `ring`
(the SDK enables no `ring` feature; the `ring` entry in `Cargo.lock` comes from optional
features of `quinn-proto` and `rustls-webpki` that are not enabled).

**Your own client or TLS config can disable it.** The SDK never pins TLS versions, key
exchange groups, curves or cipher suites (a test, `tests/tls_pinning_guard.rs`, fails if
SDK code does). If you pass your own `reqwest::Client`
(`CamundaOptions::with_http_client`), its TLS settings apply instead: restricting groups or
cipher suites, using a rustls provider without ML-KEM, building with `ring`, or enabling a
rustls build without the `prefer-post-quantum` feature can silently fall back to classical
key exchange.
