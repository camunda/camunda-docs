<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

Find your architecture follows the rules of graph version 2, for Camunda 8.11. Read the pages in this order. Each page lists its questions, options, and rules under **Instructions for AI agents**, and the page to read next:

| Page                                                                                       | Questions                                                                            |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| [Find your architecture](/self-managed/reference-architecture/guided/guided-deployment.md) | None                                                                                 |
| [Capabilities](/self-managed/reference-architecture/guided/capabilities.md)                | `tasks`, `monitor`, `analyze`, `design`, `connect`                                   |
| [Users](/self-managed/reference-architecture/guided/users.md)                              | `users`                                                                              |
| [Sign-in](/self-managed/reference-architecture/guided/sign-in.md)                          | `signIn`                                                                             |
| [Availability](/self-managed/reference-architecture/guided/availability.md)                | `availability`                                                                       |
| [Retention](/self-managed/reference-architecture/guided/retention.md)                      | `retention`                                                                          |
| [Operations](/self-managed/reference-architecture/guided/operations.md)                    | `operations`                                                                         |
| [Recommendation](/self-managed/reference-architecture/guided/recommendation.md)            | None                                                                                 |
| [Platform](/self-managed/reference-architecture/guided/platform.md)                        | `provider`, `platform`                                                               |
| [Technical options](/self-managed/reference-architecture/guided/technical-options.md)      | `regions`, `zones`, `network`, `link`, `storage`, `backup`, `tls`, `managementPlane` |
| [Your architecture](/self-managed/reference-architecture/guided/your-architecture.md)      | None                                                                                 |

### Choices

Keep the choices as a list of `key=value` pairs, with the question IDs as keys and the option IDs as values: what the user chose, and the replacements of the rules. A choice is an option that the user names or picks, even when it's the default or the recommendation. When the user accepts your recommendation, doesn't know, or doesn't mind, record nothing. Show the list to the user when they ask, and with the result: the link to the result holds it. Every question without a choice takes the answer that its rules give it. The keys, in order: `tasks`, `monitor`, `analyze`, `design`, `connect`, `users`, `signIn`, `availability`, `retention`, `operations`, `provider`, `platform`, `regions`, `zones`, `network`, `link`, `storage`, `backup`, `tls`, `managementPlane`.

### Notation

- `key` is `a` or `b`: the answer that applies to the question `key` is one of the option IDs `a` and `b`. Conditions joined with **and** must all hold.
- A question has an answer that applies when the user chose it, or else when it takes one without a choice. A question that doesn't apply has no answer.
- In **Applies only when** and **unless**, a question without an answer counts as holding. In **when**, **recommended when**, **holds when**, **listed when**, **When** of a gap, and **except when**, it counts as not holding.
- An option is unavailable when one of its rules makes it unavailable. Never offer or record an unavailable option: name the rule and its reason instead.
- A rule only looks at earlier questions. Apply the rules of the questions in the order of the pages, and of the questions on each page.

### Changes and answers that no longer hold

After every answer, and after every change, apply the rules of every later question again, in order, to the answers that you hold:

1. A question that no longer applies loses its answer.
2. A chosen answer that a rule makes unavailable is replaced by the first available option of its **replace it with** rule, which then counts as chosen. Without one, the answer is removed, and the question takes the answer that it takes without a choice.
3. Every other answer stays as it is. Never restart the interview because of a change.

Tell the user every answer that you replaced or removed, with the rule ID and its reason, and what applies now. Also tell the user every answer without a choice that changed, such as a recommendation that now gives another platform. Ask again only the questions without a choice whose available options changed.
