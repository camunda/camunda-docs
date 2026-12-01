<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Do you create a backup bucket?", with the link key `backup`.

| Value    | Option                                         | Description                                                                                                    | When it's available |
| -------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------- |
| `create` | Create a backup bucket (recommended) (default) | One bucket for the whole cluster, in the first region. Camunda writes its backups here and restores from here. | Always              |
| `none`   | No backup bucket                               | Camunda runs without backups, so you can't restore after losing data or a region.                              | Always              |
