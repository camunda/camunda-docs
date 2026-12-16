---
title: Install and start with Docker Compose
sidebar_label: Install and start
description: Download the Docker Compose distribution, start Camunda 8 locally, and stop the environment when you are done.
target-personas:
  - linux-shell
  - docker
  - docker-compose
---

import {DockerCompose} from "@site/src/components/CamundaDistributions";

Use this page to install the Docker Compose distribution locally, start Camunda 8, and stop the environment cleanly.

<!-- personas:start (generated from target-personas; run npm run personas:sync) -->

<div className="personas-box">

:::info Who this page is for
This page is written for readers with working experience in:

- **Linux and shell**
  Comfortable working in a Unix-like terminal and running shell scripts.
- **Docker**
  Runs containers locally and understands images, volumes, and ports.
- **Docker Compose**
  Runs multi-container local environments with Compose files.

:::

</div>

<!-- personas:end -->

## Prerequisites

The following prerequisites are required to run Camunda 8 Self-Managed with Docker Compose:

| Prerequisite   | Description                                                                              |
| :------------- | :--------------------------------------------------------------------------------------- |
| Docker Compose | Version 2.24.0 or later, which supports the Compose attributes used by the distribution. |
| Docker         | Version 20.10.16 or later.                                                               |

:::tip
If Docker Compose reports errors such as unsupported attributes when loading the Camunda Compose files, confirm that you are using the Docker Compose v2 plugin:

```shell
docker compose version
```

Run the commands in this guide with `docker compose`, not `docker-compose`. Confirm the output reports version 2.24.0 or later. If needed, upgrade Docker Desktop or the Docker Engine Compose plugin, then retry.
:::

## Install and start Camunda 8 with Docker Compose

To start the default lightweight Camunda 8 Self-Managed environment locally:

1. Download the Camunda 8 <DockerCompose /> archive (a `.zip` file from the [Camunda Distributions releases](https://github.com/camunda/camunda-distributions/releases) on GitHub), then extract it. Keep the complete directory, including `.env`, hidden configuration directories, and `configuration/`.
1. In the extracted directory, run:

   ```shell
   docker compose up -d
   ```

1. Wait for the environment to initialize. This can take several minutes. Run `docker compose ps` to check service health, or `docker compose logs -f orchestration connectors` to follow the lightweight startup.

Run Compose commands from the extracted directory. If Compose reports that image-version variables are unset or `.env` is missing, download and extract the complete distribution archive again instead of downloading an individual Compose file.

For available Compose files, component URLs, and authentication defaults, see [configure Docker Compose environments](./configuration.md).

## Stop Camunda 8 with Docker Compose

To stop all containers and remove associated data, run:

```shell
docker compose down -v

# or for the full configuration:
docker compose -f docker-compose-full.yaml down -v

# or for standalone Camunda Hub:
docker compose -f docker-compose-hub.yaml down -v
```

:::caution
The `-v` flag deletes all volumes, including process data, users, and other persisted state. Omit `-v` if you want to keep your data.
:::

## Next steps

- Review [configure Docker Compose environments](./configuration.md).
- Review [configure secondary storage with Docker Compose](./secondary-storage.md).
- Review [use connectors and deploy processes with Docker Compose](./connectors-and-modeling.md).
