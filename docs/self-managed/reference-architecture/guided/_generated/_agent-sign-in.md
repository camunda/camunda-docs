<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks one question. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `signIn`

Ask: "How do people and applications sign in?" Learn more: [How identity works in Camunda](/self-managed/components/identity/how-identity-works.md), [Management Identity](/self-managed/components/management-identity/overview.md). Applies always.

| Option ID  | Option                                | Description                                                              |
| ---------- | ------------------------------------- | ------------------------------------------------------------------------ |
| `builtin`  | Users that Camunda manages (default)  | Basic authentication, with users and groups in Admin.                    |
| `oidc`     | Your organization's identity provider | OpenID Connect (OIDC), such as Microsoft Entra ID or Okta.               |
| `keycloak` | Keycloak                              | Management Identity integrates with Keycloak directly. You run Keycloak. |

Rules:

- `signIn.builtin.requires.analyze+design`: `builtin` is unavailable unless `analyze` is `no` and `design` is `no`. Reason: Optimize and Camunda Hub sign in through Management Identity, which needs Keycloak or an OIDC provider.
- `signIn.oidc.recommends.0`: `oidc` is recommended when `users` is `organization` or `external`.
- `signIn.oidc.recommends.1`: `oidc` is recommended when `tasks` is `yes`.
- `signIn.keycloak.recommends.0`: `keycloak` is recommended when `analyze` is `yes`.
- `signIn.keycloak.recommends.1`: `keycloak` is recommended when `design` is `yes`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `builtin`, the default, if it's available.

**Next:** read [Availability](/self-managed/reference-architecture/guided/availability.md).
