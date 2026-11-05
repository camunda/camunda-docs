<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Where does the Orchestration Cluster run?", with the link key `compute`.

| Value | Option                  | Description                                                                                           | When it's available      | Rules out                                              |
| ----- | ----------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------ |
| `eks` | Amazon EKS              | Kubernetes and the Helm chart, with the full platform. Block storage for each broker.                 | Always                   | Nothing                                                |
| `ecs` | Amazon ECS with Fargate | Containers without operating Kubernetes. Shared Amazon EFS storage for the brokers, manual scaling.   | Always                   | Amazon OpenSearch Service or Elasticsearch (`storage`) |
| `ec2` | Amazon EC2              | The Camunda single application on virtual machines. One instance in each of three availability zones. | Requires a single region | Aurora PostgreSQL (RDBMS) (`storage`)                  |
