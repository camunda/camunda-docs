<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Do you deploy Camunda Hub and Management Identity?", with the link key `managementPlane`.

| Value    | Option                        | Description                                                                                               | When it's available                                                                                                                                                    |
| -------- | ----------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `none`   | No management plane (default) | The Orchestration Cluster and Connectors only.                                                            | Always                                                                                                                                                                 |
| `deploy` | Deploy the management plane   | Camunda Hub and Management Identity, once for several Orchestration Clusters, each with its own database. | Requires OIDC sign-in: Camunda Hub and Management Identity need an OIDC provider. Camunda Hub isn't supported on Amazon EC2. With Amazon ECS, requires a single region |
