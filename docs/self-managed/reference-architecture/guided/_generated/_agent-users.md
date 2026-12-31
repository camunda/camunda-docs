<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `users`

Ask: "Who uses Camunda?" Applies always.

| Option ID      | Option                                               | Description                               |
| -------------- | ---------------------------------------------------- | ----------------------------------------- |
| `team`         | Your development and operations teams (default)      |                                           |
| `organization` | People across your organization                      | Such as business users who work on tasks. |
| `external`     | Customers or partners, through your own applications |                                           |

Rules: none. Every option is always available.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `team`, the default, if it's available.

**Next:** read [Sign-in](/self-managed/reference-architecture/guided/sign-in.md).
