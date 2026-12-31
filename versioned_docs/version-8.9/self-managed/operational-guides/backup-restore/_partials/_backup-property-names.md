The backup properties were renamed in Camunda 8.8 and again in Camunda 8.9. If you upgraded from an earlier version, check that your configuration uses the current names:

| Setting                                                          | 8.7 and earlier                                                                   | 8.8                                   | 8.9 and later                                                         |
| :--------------------------------------------------------------- | :-------------------------------------------------------------------------------- | :------------------------------------ | :-------------------------------------------------------------------- |
| Zeebe backup store (`store`, `s3`, `gcs`, `azure`, `filesystem`) | `zeebe.broker.data.backup.*`                                                      | `camunda.data.backup.*`               | `camunda.data.primary-storage.backup.*`                               |
| Elasticsearch snapshot repository name                           | `camunda.operate.backup.repositoryName`, `camunda.tasklist.backup.repositoryName` | `camunda.data.backup.repository-name` | `camunda.data.secondary-storage.elasticsearch.backup.repository-name` |
| OpenSearch snapshot repository name                              | `camunda.operate.backup.repositoryName`, `camunda.tasklist.backup.repositoryName` | `camunda.data.backup.repository-name` | `camunda.data.secondary-storage.opensearch.backup.repository-name`    |

To get the environment variable name, convert the property to upper case, replace dots with underscores, and remove dashes. For example, `camunda.data.primary-storage.backup.store` becomes `CAMUNDA_DATA_PRIMARYSTORAGE_BACKUP_STORE`.

:::note
Camunda 8.9 and later still reads the older names if the current property is not set, and logs a warning asking you to remove them. If both are set, the current property takes precedence. If the older Operate and Tasklist repository name properties are set to different values, the application fails to start.
:::
