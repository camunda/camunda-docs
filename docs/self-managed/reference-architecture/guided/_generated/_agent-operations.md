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

Rules: none. Every option is always available.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `kubernetes`, the default, if it's available.

**Next:** read [Recommendation](/self-managed/reference-architecture/guided/recommendation.md).
