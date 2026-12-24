---
id: versioning
title: "Versioning"
sidebar_label: "Versioning"
sidebar_position: 5
mdx:
  format: md
---

# Versioning

:::caution Technical Preview
The Rust SDK is a **technical preview**. Its API surface may still evolve and changes may not follow semantic versioning. Pin an exact version if you need stability.
:::

The SDK major version tracks the Camunda server minor version: use the SDK line
that matches your server.

| Camunda server        | SDK version | Branch      |
| --------------------- | ----------- | ----------- |
| 8.10                  | `10.x`      | `stable/10` |
| 8.11 (in development) | `11.x`      | `main`      |

Releases before 10.0.0 (`0.x`) predate this scheme.

## Older servers and fields added in a later version

This SDK is generated from a spec that can run ahead of the server you connect to. A
response field that the spec marks as added in a later version (for example
`processName` on `CreateProcessInstanceResult`, added in 8.11) may be missing from an
older server's response. Such fields keep their generated Rust type, but deserialize to a
default when the server omits them instead of failing the call: an empty string or
collection, zero, `false`, the spec's own `default`, or an enum's `UNSPECIFIED` /
`UNKNOWN` variant. So `result.process_name == ""` can mean either "the BPMN defines no
name" or "the server is older than 8.11 and did not send it". Each affected field's
Rustdoc says so. The defaults come from the `x-properties-added-in-version` extension in
the spec (`scripts/hooks/hook_08_version_skew_tolerance.py`).
