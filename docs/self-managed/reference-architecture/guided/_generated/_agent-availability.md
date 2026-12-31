<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `availability`

Ask: "What must happen when a whole cloud region fails?" Learn more: [Multi-region resilience](/self-managed/concepts/multi-region/resilience-tiers.md). Applies always.

| Option ID    | Option                                         | Description                                                                              |
| ------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `standard`   | Restore within hours (default)                 | Losing minutes to hours of data is acceptable. Zone failures don't interrupt processing. |
| `critical`   | Recover in about 15 minutes, with no data loss | Business critical. An operator runs the failover.                                        |
| `continuous` | Keep processing without an operator            | Processing continues through the loss of a region.                                       |

Rules:

- `availability.continuous.requires.analyze`: `continuous` is unavailable unless `analyze` is `no`. Reason: Optimize isn't available when processing continues through a region loss: that needs relational secondary storage, and Optimize requires Elasticsearch or OpenSearch.
- `availability.continuous.nearest`: if a change makes a chosen `continuous` unavailable, replace it with the first available of `critical`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `standard`, the default, if it's available.

**Next:** read [Retention](/self-managed/reference-architecture/guided/retention.md).
