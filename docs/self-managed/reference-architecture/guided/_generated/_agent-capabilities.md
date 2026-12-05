<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Questions `tasks`, `monitor`, `analyze`, `design`, and `connect`

Ask: "What should Camunda do for your business?" as one question: the user picks any number of these, or none. Automate processes is always part of the architecture. Record `key=yes` for each capability that the user picks, and nothing for the others: they stay `no`. To drop a capability later, remove its key.

| Key       | Capability                                                          | Values                | Learn more                                                   |
| --------- | ------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------ |
| `tasks`   | People work on tasks in the processes                               | `no` (default), `yes` | [Tasklist](/components/tasklist/introduction-to-tasklist.md) |
| `monitor` | Operations teams monitor and troubleshoot running processes         | `no` (default), `yes` | [Operate](/components/operate/operate-introduction.md)       |
| `analyze` | Analysts analyze process performance and build reports              | `no` (default), `yes` | [Optimize](/components/optimize/what-is-optimize.md)         |
| `design`  | Teams design processes in the browser and manage clusters centrally | `no` (default), `yes` | [Camunda Hub](/components/hub/index.md)                      |
| `connect` | Processes connect to external systems, such as REST APIs or queues  | `no` (default), `yes` | [Connectors](/components/connectors/introduction.md)         |

Rules: none. Each key is `yes` or `no`, and `no` without a choice.

**Next:** read [Users](/self-managed/reference-architecture/guided/users.md).
