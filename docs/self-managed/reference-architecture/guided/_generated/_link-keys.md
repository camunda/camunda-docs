<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

| Key               | Step              | Question                                                            | Values                                                   |
| ----------------- | ----------------- | ------------------------------------------------------------------- | -------------------------------------------------------- |
| `tasks`           | Capabilities      | People work on tasks in the processes                               | `no` (default), `yes`                                    |
| `monitor`         | Capabilities      | Operations teams monitor and troubleshoot running processes         | `no` (default), `yes`                                    |
| `analyze`         | Capabilities      | Analysts analyze process performance and build reports              | `no` (default), `yes`                                    |
| `design`          | Capabilities      | Teams design processes in the browser and manage clusters centrally | `no` (default), `yes`                                    |
| `connect`         | Capabilities      | Processes connect to external systems, such as REST APIs or queues  | `no` (default), `yes`                                    |
| `users`           | Users             | Who uses Camunda?                                                   | `team` (default), `organization`, `external`             |
| `signIn`          | Sign-in           | How do people and applications sign in?                             | `builtin` (default), `oidc`, `keycloak`                  |
| `availability`    | Availability      | What must happen when a whole cloud region fails?                   | `standard` (default), `critical`, `continuous`           |
| `retention`       | Retention         | How long do you keep the history of finished processes?             | `weeks` (default), `years`                               |
| `operations`      | Operations        | How does your team prefer to run software?                          | `kubernetes` (default), `openshift`, `containers`, `vms` |
| `provider`        | Platform          | Which cloud provider do you use?                                    | `aws` (default), `azure`, `gcp`                          |
| `platform`        | Platform          | Where does Camunda run?                                             | `eks` (default), `rosa`, `ecs`, `ec2`, `aks`, `gke`      |
| `regions`         | Technical options | How many regions does the Orchestration Cluster span?               | `1` (default), `2`, `3`                                  |
| `zones`           | Technical options | How are brokers and replicas laid out over the regions?             | `1-zone`, `4-4`, `2-2-1` (default)                       |
| `network`         | Technical options | Where does the network come from?                                   | `create` (default), `existing`                           |
| `link`            | Technical options | How do the regions connect?                                         | `peering` (default), `tgw`                               |
| `storage`         | Technical options | Which secondary storage does the Orchestration Cluster use?         | `search` (default), `rdbms`                              |
| `backup`          | Technical options | Do you create a backup bucket?                                      | `create` (default), `none`                               |
| `tls`             | Technical options | How do users reach the web applications and APIs?                   | `https`, `http` (default)                                |
| `managementPlane` | Technical options | What does the management plane hold?                                | `none` (default), `identity`, `hub`                      |

For example, the link of the example "Recover a business-critical deployment in minutes" is [`your-architecture/?tasks=yes&monitor=yes&users=organization&availability=critical`](/self-managed/reference-architecture/guided/your-architecture.md?tasks=yes&monitor=yes&users=organization&availability=critical).
