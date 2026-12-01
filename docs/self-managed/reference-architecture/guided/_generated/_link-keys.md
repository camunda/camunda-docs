<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

| Key               | Step                  | Question                                                          | Values                              |
| ----------------- | --------------------- | ----------------------------------------------------------------- | ----------------------------------- |
| `cloud`           | Cloud provider        | Which cloud provider do you deploy to?                            | `aws` (default)                     |
| `regions`         | Cloud provider        | How many regions do you need?                                     | `1` (default), `2`, `3`             |
| `vpc`             | Network               | Where does the VPC come from?                                     | `create` (default), `existing`      |
| `link`            | Network               | How do the regions connect?                                       | `peering` (default), `tgw`          |
| `compute`         | Compute               | Where does the Orchestration Cluster run?                         | `eks`, `ecs`, `ec2`                 |
| `storage`         | Secondary storage     | Which secondary storage does the cluster use?                     | `aurora`, `opensearch`              |
| `dbClass`         | Secondary storage     | Which Aurora instance class do you start with?                    | `t3` (default), `r6g`, `serverless` |
| `backup`          | Object storage        | Do you create a backup bucket?                                    | `create` (default), `none`          |
| `tls`             | Exposure              | How do users reach the web applications?                          | `http` (default), `https`           |
| `raftNlb`         | Exposure              | Do you create the internal load balancer for broker traffic?      | `yes` (default), `no`               |
| `auth`            | Identity              | How do users and clients sign in?                                 | `basic` (default), `oidc`           |
| `zones`           | Orchestration Cluster | How are brokers and replicas laid out over zones?                 | `1-zone`, `3-3`, `3-3-1`, `2-2-1`   |
| `managementPlane` | Management plane      | Do you deploy Camunda Hub and Management Identity?                | `none` (default), `deploy`          |
| `idp`             | Management plane      | Which OIDC provider do the management plane and the clusters use? | `guide` (default), `own`            |

For example, the link of the example "Run on Amazon EKS in two regions with the management plane" is [`your-architecture/?regions=2&compute=eks&storage=opensearch&auth=oidc&managementPlane=deploy`](/self-managed/reference-architecture/guided/your-architecture.md?regions=2&compute=eks&storage=opensearch&auth=oidc&managementPlane=deploy).
