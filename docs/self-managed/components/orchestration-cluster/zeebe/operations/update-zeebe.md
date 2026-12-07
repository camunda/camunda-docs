---
id: update-zeebe
title: "Upgrade Zeebe"
description: "This section describes how to upgrade Zeebe to a new version."
---

Zeebe versions can be upgraded:

- From any patch version to a newer patch of the same minor version
- To any patch of the next minor version.

Upgrades can be rolling or offline.

:::info
Review the [upgrade guide](/self-managed/upgrade/components/index.md) for general upgrade procedures you must follow and to check for known issues relating to the specific upgrade you are planning.
:::

## Rolling update

A **rolling update** ensures the Zeebe cluster stays available by upgrading brokers and gateways one by one instead of all at once.

There are three parts to a rolling update: the Zeebe Broker, Zeebe Gateway, and clients.

We recommend upgrading brokers first, then gateways, and finally clients. This ensures clients don't use new APIs that are not yet supported by the brokers or gateways.

Because Zeebe is backwards compatible with the previous minor version, upgrading gateways and clients is not strictly necessary and can happen any time after upgrading the brokers.

While upgrading brokers, leadership for partitions will rotate which may cause brief unavailability or loss of performance on the affected partitions.

The procedure to do a rolling update of Zeebe brokers is the following:

1. Pick the broker with the highest ID that runs the old version.
2. Shut down the broker.
3. Upgrade the broker software to the new version.
4. Start the broker and wait for it to become ready and healthy.
5. Repeat until all brokers are upgraded.

Upgrade all brokers to the same patch version of the new minor version. A cluster checks that each broker supports the behavior the cluster has enabled. A patch version can add behavior, so the cluster can refuse a broker that runs a lower patch version if it doesn't support that behavior. If a broker is refused, see [broker is refused after an upgrade](#broker-is-refused-after-an-upgrade).

Gateways are upgraded with the same procedure, upgrading each replica one by one.

Clients can be upgraded according to your requirements and environment, for example by simply deploying a new version of your worker applications.

For disaster recovery, you may want to take [backups](/self-managed/operational-guides/backup-restore/backup-and-restore.md) before the upgrade.

If you plan to immediately upgrade again, wait to give all brokers a chance to take new snapshots.
The snapshot period is five minutes by default but is [configurable via `camunda.data.snapshot-period`](../configuration/broker.md#camundadata).

### Using Helm

If your Zeebe deployment is managed by our [Helm charts](/self-managed/deployment/helm/install/quick-install.md), the rolling update procedure is already automated.

:::note
Zeebe brokers are managed by a [`StatefulSet`](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/#update-strategies). Zeebe Gateways are managed by a [`Deployment`](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#updating-a-deployment).
:::

#### Upgrading brokers

Ensure the `StatefulSet` for brokers is ready to do a rolling update by checking that:

- The update strategy is `RollingUpdate`.
- All replicas are ready.
- The version is at least 8.5.0.

The following is an example how to verify these properties.
Depending on your environment, you may have to adjust these commands slightly.

```
$ kubectl get statefulsets -l app.kubernetes.io/component=zeebe-broker -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.spec.updateStrategy.type}{"\n"}{end}'
camunda-platform-zeebe  RollingUpdate
$ kubectl rollout status statefulset -l app.kubernetes.io/component=zeebe-broker
statefulset rolling update complete 3 pods at revision camunda-platform-zeebe-d69689fbc...
$ kubectl get services -l app.kubernetes.io/component=zeebe-gateway
NAME                             TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)                       AGE
camunda-platform-zeebe-gateway   ClusterIP   10.96.227.153   <none>        9600/TCP,26500/TCP,8080/TCP   21m
$ kubectl port-forward services/camunda-platform-zeebe-gateway 8080:8080 &
$ curl localhost:8080/v2/topology | jq .brokers[].version && kill %1
8.5.0
8.5.0
8.5.0
```

To start the rolling update, upgrade the Helm deployment to use a new version of Zeebe.
Set `$NEW_ZEEBE_VERSION` to the version you want to upgrade to, for example `8.5.2`.
Remember to read the [upgrade guide](/self-managed/upgrade/components/index.md) to check for known issues.
Then, start the rolling update with `helm upgrade`.

```
$ export NEW_ZEEBE_VERSION=8.5.2
$ helm upgrade camunda-platform camunda/camunda-platform --reuse-values --set zeebe.image.tag=$NEW_ZEEBE_VERSION
```

Then, wait for the rolling update to complete:

```
$ kubectl rollout status statefulset -l app.kubernetes.io/component=zeebe-broker
Waiting for 3 pods to be ready...
Waiting for 2 pods to be ready...
Waiting for 1 pods to be ready...
statefulset rolling update complete 3 pods at revision camunda-platform-zeebe-5b7f7d6477...
```

When the command finishes, all Zeebe brokers are upgraded to the new version and should be ready.
We can verify this by running the command to check versions again:

```shell
$ kubectl port-forward services/camunda-platform-zeebe-gateway 8080:8080 &
$ curl localhost:8080/v2/topology | jq .brokers[].version && kill %1
8.5.2
8.5.2
8.5.2
```

#### Upgrading gateways

Ensure the deployment of gateways is ready to do a rolling update by checking that:

- All replicas are ready.
- The version is at least 8.5.

You can use the following command to verify this:

```
$ kubectl get deployment -l app.kubernetes.io/component=zeebe-gateway
NAME                             READY   UP-TO-DATE   AVAILABLE   AGE
camunda-platform-zeebe-gateway   2/2     2            2           4h25m
```

Then, upgrade the version via Helm:

```
$ helm upgrade camunda-platform camunda/camunda-platform --reuse-values --set zeebe-gateway.image.tag=$NEW_ZEEBE_VERSION
```

Wait for the upgrade to complete:

```
$ kubectl rollout status deployment -l app.kubernetes.io/component=zeebe-gateway
```

At this point, both brokers and gateways are upgraded.
Your client applications are ready to be upgraded as well and can start using features added in the new version.

### Troubleshooting

#### Rolling update is not completing

A rolling update can become stuck due to outside interference such as failing Kubernetes pods.

To recover from this, the upgrade can be forced by not waiting on each broker to become ready and instead directly upgrading all brokers at once.
Assuming you use our Helm charts, this can be done via the following command:

```
$ kubectl delete pod -l app.kubernetes.io/component=zeebe-broker
```

This will recreate all broker pods from scratch, running the new version.
Because the upgrade is no longer rolling and all brokers are shut down at the same time, a short downtime is to be expected.

#### Failed to install partition

If upgraded brokers log the error message `Failed to install partition` and do not become healthy, look for more details to understand if this is caused by the rolling update.

If the error is caused by `Cannot upgrade to or from a pre-release version`, Zeebe detected that either the version you started from or the version you upgraded to is a pre-release version.

This is not permitted because pre-release versions such as alpha releases are considered unstable and do not guarantee compatibility with any other version.

:::note
If you attempted to upgrade from a minor release to a pre-release or alpha version, it is possible to roll back to the previous version of Zeebe. Note that version rollbacks are not supported in most other instances.
:::

If the log message includes `Snapshot is not compatible with current version`, the rolling update failed and manual recovery is required.

:::note
This message can also be logged by not yet upgraded brokers, in which case it should resolve itself automatically as soon as the [rolling update completes](#rolling-update-is-not-completing).
:::

The exact scenario is further described in the log message and can be one of the following:

##### Snapshot is not compatible with current version: `SkippedMinorVersion`

This normally occurs when attempting an upgrade from one minor version to a newer one while skipping minor versions in between. For example, upgrading from 8.5 to 8.7 directly without first upgrading to 8.6.

This is not supported and Zeebe refuses to run when detecting this. To recover, you may be able to roll back to the previous version and then upgrade to the next minor version first.

Another much more unlikely cause may be that you upgraded multiple times before Zeebe brokers could take snapshots.

For example, if you first upgrade from 8.5 to 8.6 and then immediately to 8.7, the upgraded brokers running 8.7 may find snapshots taken by 8.5 and refuse to run. You can recover from this manually.

##### Snapshot is not compatible with current version: `PatchDowngrade` or `MinorDowngrade`

These indicate a deliberate version downgrade which Zeebe does not support.
If you mistakenly tried to downgrade either the patch or minor version, you can restore by switching to the original version again.

:::note
This message may show up during a rolling update on not yet upgraded broker.
In that case, it is caused by upgraded brokers sharing snapshots with not yet upgraded brokers.
This should resolve automatically once the broker is upgraded.
:::

If this persists, you can [force the upgrade](#rolling-update-is-not-completing). Alternatively, it is possible to restart Zeebe with the "skipped" minor version. Note that version rollbacks are not supported in most other instances.

#### Broker is refused after an upgrade

If an upgraded broker continues running but reports it's not ready, the cluster might have refused it. The broker logs the reason and doesn't start its partitions. Check the broker logs for the reason it was refused.

A cluster refuses a broker when the broker doesn't support all the behavior the cluster has enabled. Examples of when this can happen include:

- Brokers run different patch versions of the same minor version, and the broker runs a lower patch version that doesn't support behavior added by a later patch.
- A broker was down while the cluster enabled new behavior, or it started with an empty data directory.
- You roll back a broker to a lower version after the cluster enabled new behavior.

To recover, stop the broker and restart it with the same patch version as the other brokers, or a newer one. The log message names what the broker doesn't support.

To avoid this, upgrade all brokers to the same patch version, and wait until the cluster is healthy before you upgrade again.

## Offline upgrade

See the [upgrade guide](/self-managed/upgrade/components/index.md) for specific instructions per Zeebe version.

To upgrade a Zeebe cluster, take the following steps:

1. Shut down all Zeebe brokers and other components of the system.
1. Take a [backup](./backups.md) of your Zeebe brokers and Elasticsearch `data` folder if used.
1. Upgrade all Zeebe brokers and gateways to the new version.
1. Restart the system components.

## Partitions admin endpoint

This endpoint allows querying the status of the partitions and performing operations to prepare an upgrade.

The endpoint is available under `http://{zeebe-broker}:{management.server.port}/actuator/partitions` (default port: `9600`).

It is enabled by default. It can be disabled in the configuration by setting:

```
management.endpoint.partitions.enabled=false
```

### Query the partition status

The status of the partitions can be queried with a `GET` request:

```
/actuator/partitions
```

The response contains all partitions of the broker mapped to the partition-id.

<details>
  <summary>Full Response</summary>
  <p>

```
{
    "1":{
        "role":"LEADER",
        "snapshotId":"399-1-1601275126554-490-490",
        "processedPosition":490,
        "processedPositionInSnapshot":490,
        "streamProcessorPhase":"PROCESSING"
    }
}
```

  </p>
</details>
