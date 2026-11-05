<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Do you create the internal load balancer for broker traffic?", with the link key `raftNlb`. This question applies only with Amazon ECS.

| Value | Option                             | Description                                                                             | When it's available                                                    |
| ----- | ---------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `yes` | Create it from the start (default) | Brokers of another region join through it. Adding it later can replace the ECS service. | Always                                                                 |
| `no`  | Not now                            | A single region that you don't plan to grow.                                            | Requires a single region: brokers of the other regions join through it |
