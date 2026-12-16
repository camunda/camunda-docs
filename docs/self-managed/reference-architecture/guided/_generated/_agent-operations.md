<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `operations`

Ask: "How does your team prefer to run software?" Learn more: [Kubernetes reference architecture](/self-managed/reference-architecture/kubernetes.md), [Containers reference architecture](/self-managed/reference-architecture/containers.md), [Manual reference architecture](/self-managed/reference-architecture/manual.md). Applies always.

| Option ID    | Option                                    | Description |
| ------------ | ----------------------------------------- | ----------- |
| `kubernetes` | On Kubernetes (default)                   |             |
| `openshift`  | On Red Hat OpenShift                      |             |
| `containers` | In managed containers, without Kubernetes |             |
| `vms`        | On virtual machines                       |             |

Rules:

- `operations.openshift.requires.availability`: `openshift` is unavailable unless `availability` is `standard` or `critical`. Reason: Processing through a region loss needs three regions, which only Amazon EKS supports.
- `operations.containers.requires.analyze`: `containers` is unavailable unless `analyze` is `no`. Reason: Amazon ECS doesn't run Optimize.
- `operations.containers.requires.availability`: `containers` is unavailable unless `availability` is `standard` or `critical`. Reason: Processing through a region loss needs three regions, which only Amazon EKS supports.
- `operations.containers.requires.availability.when.design`: `containers` is unavailable when `design` is `yes`, unless `availability` is `standard`. Reason: With Camunda Hub, Amazon ECS runs in one region only, so it can't recover from a region loss in minutes.
- `operations.vms.requires.analyze+design`: `vms` is unavailable unless `analyze` is `no` and `design` is `no`. Reason: Amazon EC2 doesn't run Optimize or Camunda Hub.
- `operations.vms.requires.availability`: `vms` is unavailable unless `availability` is `standard`. Reason: Amazon EC2 runs in one region only, so it can't recover from a region loss in minutes.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `kubernetes`, the default, if it's available.

**Next:** read [Recommendation](/self-managed/reference-architecture/guided/recommendation.md).
