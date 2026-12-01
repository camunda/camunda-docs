<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "How many regions do you need?", with the link key `regions`.

| Value | Option                | Description                                                                                                        | When it's available |
| ----- | --------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------- |
| `1`   | One region (default)  | Three availability zones. Survives the loss of a zone; restore from backups after the loss of a region.            | Always              |
| `2`   | Two regions           | Recovery in about 15 minutes after a region loss, with a manual failover.                                          | Always              |
| `3`   | Three or more regions | Processing continues through the loss of a region. Requires relational secondary storage, which excludes Optimize. | Always              |
