<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "How do users and clients sign in?", with the link key `auth`.

| Value   | Option                          | Description                                                                                    | When it's available |
| ------- | ------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------- |
| `basic` | Basic: built-in users (default) | A standalone cluster, or an evaluation. Passwords are generated and stored in Secrets Manager. | Always              |
| `oidc`  | OIDC: an identity provider      | Your own provider, or the identity provider of the management plane. Required by Camunda Hub.  | Always              |
