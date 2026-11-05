<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "Which OIDC provider do the management plane and the clusters use?", with the link key `idp`. This question applies only with the management plane.

| Value   | Option                                               | Description                                                                             | When it's available |
| ------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------- |
| `guide` | Deploy the identity provider of this guide (default) | An OIDC provider in the management plane, with a client for each cluster and component. | Always              |
| `own`   | Use your own provider                                | Such as Microsoft Entra ID or Okta.                                                     | Always              |
