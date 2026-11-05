<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Which Aurora instance class do you start with?", with the link key `dbClass`. This question applies only with Aurora PostgreSQL.

| Value        | Option                          | Description                                        | When it's available                                                   |
| ------------ | ------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------- |
| `t3`         | db.t3.medium (default)          | A demonstration in one region. No Global Database. | Requires a single region: Aurora Global Databases don't support db.t3 |
| `r6g`        | db.r6g.large or another r-class | A deployment that grows to a second region.        | Always                                                                |
| `serverless` | db.serverless                   | A deployment with a varying load.                  | Always                                                                |
