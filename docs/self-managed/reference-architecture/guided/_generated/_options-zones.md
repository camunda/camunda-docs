<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "How are brokers and replicas laid out over zones?", with the link key `zones`.

| Value    | Option                                  | Description                                                                                                             | When it's available    |
| -------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `1-zone` | One zone: three brokers, three replicas | A single region. Replication factor 3.                                                                                  | Requires one region    |
| `3-3`    | Two zones: 3-3                          | Each region holds a full copy. Replication factor 6. Losing a region stops processing until you remove the failed zone. | Requires two regions   |
| `3-3-1`  | Three zones: 3-3-1                      | Replication factor 7. Processing continues when one region fails. A small third region carries a vote.                  | Requires three regions |
| `2-2-1`  | Three zones: 2-2-1                      | Replication factor 5. Follows the same rule: no zone holds half of the replicas.                                        | Requires three regions |
