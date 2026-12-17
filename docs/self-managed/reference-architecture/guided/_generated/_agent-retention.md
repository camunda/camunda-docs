<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `retention`

Ask: "How long do you keep the history of finished processes?" Learn more: [Data retention](/self-managed/components/orchestration-cluster/core-settings/concepts/data-retention.md), [Secondary storage](/self-managed/concepts/secondary-storage/index.md). Applies always.

| Option ID | Option                  | Description                              |
| --------- | ----------------------- | ---------------------------------------- |
| `weeks`   | Days or weeks (default) | Long enough to operate and troubleshoot. |
| `years`   | Months or years         | For audits, compliance, or reporting.    |

Rules: none. Every option is always available.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `weeks`, the default, if it's available.

**Next:** read [Operations](/self-managed/reference-architecture/guided/operations.md).
