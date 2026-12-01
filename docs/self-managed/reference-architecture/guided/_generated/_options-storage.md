<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Which secondary storage does the cluster use?", with the link key `storage`.

| Value        | Option                                     | Description                                                                              | When it's available                                                                                                     |
| ------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `aurora`     | Aurora PostgreSQL (RDBMS)                  | Relational operations and moderate query workloads. The guided storage stage creates it. | Not available with Amazon EC2                                                                                           |
| `opensearch` | Amazon OpenSearch Service or Elasticsearch | Search-heavy, filter-heavy, and analytics-heavy workloads. Required by Optimize.         | Requires one or two regions: three regions use relational secondary storage. Not available with Amazon ECS with Fargate |
