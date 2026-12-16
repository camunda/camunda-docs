---
id: containers
title: "Container deployment overview"
sidebar_label: "Containers"
description: "Overview of the Camunda 8 container deployment reference architecture."
target-personas:
  - docker
  - aws-core
  - aws-ecs
  - camunda-architecture
---

With container-based deployments, you can run the [Camunda 8 Orchestration Cluster](./reference-architecture.md#camunda-hub-vs-orchestration-cluster) in a portable, consistent runtime with the benefits of containerization, without managing Kubernetes.

The following container deployment options are currently available:

- **[Amazon ECS with Fargate (single region)](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs.md)**: Deploy to Amazon ECS with Fargate and Aurora PostgreSQL in a single AWS region.
- **[Amazon ECS with Fargate (dual region)](/self-managed/deployment/containers/cloud-providers/amazon/aws-ecs-dual-region.md)**: Active-active across two AWS regions, backed by Aurora Global Database. Experimental reference architecture.

<!-- personas:start (generated from target-personas; run npm run personas:sync) -->

<div className="personas-box">

:::info Who this page is for
This page is written for readers with working experience in:

- **Docker**
  Runs containers locally and understands images, volumes, and ports.
- **AWS fundamentals**
  Works in an AWS account with IAM, networking, and the CLI.
- **Amazon ECS and Fargate**
  Runs containerized services on Amazon ECS.
- **Camunda 8 architecture**
  Understands Camunda 8 components and how a cluster fits together.

:::

</div>

<!-- personas:end -->
