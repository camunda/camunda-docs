<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "How do the regions connect?", with the link key `link`. This question applies only with two or more regions.

| Value     | Option                | Description                                                                                                 | When it's available                                       |
| --------- | --------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `peering` | VPC peering (default) | Two regions, and no cross-region network in place yet. Simpler to manage.                                   | Requires two regions: three regions use a transit gateway |
| `tgw`     | Transit gateway       | Three or more regions, an existing transit gateway, or a hub-and-spoke topology. Hourly and per-GB charges. | Always                                                    |
