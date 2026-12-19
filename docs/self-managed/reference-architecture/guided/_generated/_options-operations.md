<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

Options for "How does your team prefer to run software?", with the link key `operations`.

| Value        | Option                                    | Description | When it's available                                                                                                                                                                                                            |
| ------------ | ----------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `kubernetes` | On Kubernetes (default)                   |             | Always                                                                                                                                                                                                                         |
| `openshift`  | On Red Hat OpenShift                      |             | Processing through a region loss needs three regions, which only Amazon EKS supports                                                                                                                                           |
| `containers` | In managed containers, without Kubernetes |             | Amazon ECS doesn't run Optimize. Processing through a region loss needs three regions, which only Amazon EKS supports. With Camunda Hub, Amazon ECS runs in one region only, so it can't recover from a region loss in minutes |
| `vms`        | On virtual machines                       |             | Amazon EC2 doesn't run Optimize or Camunda Hub. Amazon EC2 runs in one region only, so it can't recover from a region loss in minutes                                                                                          |
