---
id: docker
sidebar_label: Docker
title: Camunda Docker images
keywords: ["camunda docker"]
description: Learn about Camunda Docker images, their supported platforms, and recommended production alternatives.
target-personas:
  - linux-shell
  - docker
---

Camunda provides [official Docker images](https://hub.docker.com/u/camunda) for all major components.

<!-- personas:start (generated from target-personas; run npm run personas:sync) -->

<div className="personas-box">

:::info Who this page is for
This page is written for readers with working experience in:

- **Linux and shell**
  Comfortable working in a Unix-like terminal and running shell scripts.
- **Docker**
  Runs containers locally and understands images, volumes, and ports.

:::

</div>

<!-- personas:end -->

## Docker images vs. Docker Compose

Docker images are suitable for production deployments.

By contrast, the provided [Docker Compose files](../../quickstart/developer-quickstart/docker-compose.md) are intended only for quick start, development, and testing.

For production, we recommend using [Kubernetes with Helm](../helm/install/quick-install.md). Advanced users can create their own hardened Docker Compose configuration, but this requires additional effort.

## Platform support

- Use the `linux/amd64` or `linux/arm64` image for production environments.
- All images are publicly accessible.

Docker images are supported for production only on Linux systems.
Windows and macOS are supported for development environments only.

## Docker images and configuration references

| Component             | Docker image                                                                                                                      | Configuration docs                                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Orchestration Cluster | [camunda/camunda](https://hub.docker.com/r/camunda/camunda)                                                                       | [Environment variables](../../components/orchestration-cluster/overview.md)                                                |
| Management Identity   | [camunda/identity](https://hub.docker.com/r/camunda/identity)                                                                     | [Management Identity configuration](../../components/management-identity/configuration/identity-configuration-overview.md) |
| Optimize              | [camunda/optimize](https://hub.docker.com/r/camunda/optimize)                                                                     | [Optimize configuration](../../components/optimize/overview.md)                                                            |
| Connectors            | [camunda/connectors](https://hub.docker.com/r/camunda/connectors)                                                                 | [Connectors configuration](../../components/connectors/overview.md)                                                        |
| Connectors Bundle     | [camunda/connectors-bundle](https://hub.docker.com/r/camunda/connectors-bundle)                                                   | [Connectors configuration](../../components/connectors/overview.md)                                                        |
| Camunda Hub           | [camunda/hub](https://hub.docker.com/r/camunda/hub)<br/>[camunda/hub-websockets](https://hub.docker.com/r/camunda/hub-websockets) | [Camunda Hub configuration](../../components/hub/configuration/properties.md)                                              |
