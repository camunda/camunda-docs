---
id: overview
title: "Zeebe Gateway"
sidebar_label: "Overview"
description: "Learn about this component and contact point of the Zeebe cluster which allows Zeebe clients to communicate with Zeebe brokers inside a Zeebe cluster."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The Zeebe Gateway is a component of the Zeebe cluster; it can be considered the contact point for the Zeebe cluster which allows Zeebe clients to communicate with Zeebe brokers inside a Zeebe cluster. For more information about the Zeebe Broker, visit our [additional documentation](../../../../../components/zeebe/technical-concepts/architecture.md#brokers).

To summarize, the Zeebe Broker is the main part of the Zeebe cluster, which does all the heavy work like processing, replicating, exporting, and everything based on partitions. The Zeebe Gateway acts as a load balancer and router between Zeebe’s processing partitions.

<!-- Editable source: ./assets/zeebe-gateway-overview.excalidraw -->

![A client sends gRPC or HTTP(S) requests to the Zeebe Gateway, which forwards commands to the partition leaders on Broker 1 (leader of partition N) and Broker 2 (leader of partition N + 1). Broker 0 hosts only followers of partitions N and N + 1, so the gateway sends it no commands.](./assets/zeebe-gateway-overview.svg)

To interact with the Zeebe cluster, the Zeebe client sends a command to the gateway either as a gRPC message (to port `26500` by default), or a plain HTTP request to its REST API (to port `8080` by default). Given the gateway supports gRPC as well as an OpenAPI spec, the user can use several clients in different languages to interact with the Zeebe cluster. For more information, read our [overview](../../../../../apis-tools/working-with-apis-tools.md).

:::note
Be aware Zeebe brokers divide data into partitions (shards), and use RAFT for replication. Read more on RAFT [here](../../../../../components/zeebe/technical-concepts/clustering.md#raft-consensus-and-replication-protocol).
:::

When the Zeebe Gateway receives a valid message, it is translated to an internal binary format and forwarded to one of the partition leaders inside the Zeebe cluster. The command type and values can determine to which partition the command is forwarded.

For example, creating a new process instance is sent in a round-robin fashion to the different partitions. If the command relates to an existing process instance, the command must be sent to the same partition where it was first created (determined by the key).

To determine the current leader for the corresponding partition, the gateway must maintain the topology of the Zeebe cluster. The gateway(s) and broker(s) form a cluster using gossip protocol to distribute information.

## Why do we have the Zeebe Gateway and what problems does it solve?

The Zeebe Gateway protects the brokers from external sources. In standalone mode, it allows the creation of a demilitarized zone ([DMZ](<https://en.wikipedia.org/wiki/DMZ_(computing)>)) in which the Zeebe Gateway is the only contact point. With an embedded gateway, the Orchestration Cluster nodes are the contact point, and the DMZ boundary is usually a load balancer or reverse proxy in front of them.

The Zeebe Gateway also allows you to easily create clients in your language of choice while keeping the client implementation as thin as possible. The clients can be kept thin, since the gateway takes care of the cluster topology and forwards the requests to the right partitions. There are already several client implementations available, officially-supported, and community-maintained. Check the list [here](../../../../../apis-tools/working-with-apis-tools.md).

In standalone mode, the gateway can be run and scaled independently of the brokers, which means it translates the messages, distributes them to the correct partition leaders, and separates the concerns of the applications. For example, if your system encounters a spike of incoming requests, and you have set up enough partitions on the broker side up front, but not enough gateways to handle the load, you can easily scale them up.

## Embedded versus standalone

The Zeebe Gateway can be run in two different ways: embedded and standalone.

<Tabs groupId="embeddedstandalone" defaultValue="embedded" queryString values={[{label: 'Embedded', value: 'embedded' },{label: 'Standalone', value: 'standalone' }]} >

<TabItem value="embedded">

Running the gateway in embedded mode means it will run as part of the Zeebe Broker. The broker will accept gRPC client messages via the embedded gateway and distribute the translated requests inside the cluster. This means the request accepted by the embedded gateway does not necessarily go to the same broker, where the embedded gateway is running.

The embedded gateway is the default since Camunda 8.8, where the Orchestration Cluster components are bundled into a single application. `zeebe.broker.gateway.enable` defaults to `true`. Every Orchestration Cluster node then accepts client traffic on port `26500` for gRPC and port `8080` for REST, and you distribute that traffic across the nodes with a load balancer. Both the [Kubernetes reference architecture](/self-managed/reference-architecture/kubernetes.md) and the [manual reference architecture](/self-managed/reference-architecture/manual.md) run in this mode.

The embedded gateway also reduces the burden of deploying and running multiple applications in development and testing. For example, in [zeebe-process-test](https://github.com/camunda/zeebe-process-test) an embedded gateway is used to accept the client commands and write directly to the engine.

:::note Be aware
If the gateway is running in the embedded mode, it will consume resources from the broker, which might impact the performance of the system.
:::

</TabItem>

<TabItem value="standalone">

Running the gateway in standalone mode means the gateway will be executed as its own application, started with the `gateway` entry point of the distribution instead of `camunda`. This separates concerns and lets you scale the gateway independently of the brokers, based on the current workload.

Since Camunda 8.8, standalone mode is not part of a Camunda reference architecture:

- The Helm charts no longer deploy a gateway workload. They deploy a single Orchestration Cluster StatefulSet with the embedded gateway, sized with `orchestration.clusterSize`.
- The [manual reference architecture](/self-managed/reference-architecture/manual.md) runs the same single application on every node.

Use the embedded gateway unless you have a specific reason to run a standalone gateway.

</TabItem>
</Tabs>
