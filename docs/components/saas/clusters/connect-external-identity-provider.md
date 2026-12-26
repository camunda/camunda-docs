---
id: connect-external-identity-provider
title: Connect an external identity provider
sidebar_label: Connect an external identity provider
description: "Register a custom OpenID Connect (OIDC) identity provider for a Camunda 8 SaaS cluster so your users can sign in with your organization's own IdP."
---

Register one custom OpenID Connect (OIDC) identity provider for a cluster so your users can sign in with your organization's own identity provider (IdP), alongside Camunda's built-in provider.

This setting requires a cluster on Camunda 8.10.1 or any later version. Only organization admins can change it. To automate the setup, use the [Administration API](#manage-the-external-identity-provider-with-the-administration-api).

:::note
This configures sign-in to the Orchestration Cluster (Operate, Tasklist, Admin, and the APIs) only. Camunda Hub, Console, and Web Modeler continue to use Camunda's built-in provider. To connect an IdP for your whole organization instead, see [connect to an identity provider](/components/concepts/access-control/connect-to-identity-provider.md).
:::

## Prerequisites

- Organization admin access to the cluster in Console.
- A cluster on Camunda 8.10.1 or any later version.
- An OIDC-compliant identity provider (for example, Microsoft Entra ID, Okta, Ping Identity, or Keycloak) with administrative access to register a new application, and a public (internet-reachable) issuer URL.

## Step 1: Get the cluster's redirect URI

1. In Console, in the left navigation under **Clusters**, select the cluster.
2. On the **Settings** tab, under **External identity provider**, click **Configure** (or **Edit** if a provider is already configured).
3. Copy the **Redirect URI** shown at the top of the dialog. Copy the entire value, including the query string: it identifies this specific cluster to your IdP.

Keep this dialog open, or copy the redirect URI somewhere safe. You need it in the next step.

## Step 2: Register an application in your IdP

1. Register a new application/client for this cluster in your IdP.
2. Set the application's redirect URI (sometimes called a callback URL) to the value you copied in [step 1](#step-1-get-the-clusters-redirect-uri).
3. Enable OIDC support and configure the scopes you plan to use (Camunda defaults to `openid profile`).
4. Ensure the client is allowed to access user information.
5. Note the **client ID**, **client secret**, and **issuer URL**. You need these in the next step.

## Step 3: Configure the identity provider in Console

Back in the configuration dialog, fill in the following fields:

| Field                    | Description                                                                                                                                                                                                                                | Required                   |
| :----------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| **Name (identifier)**    | A unique internal identifier for this provider. Lowercase letters and digits, starting with a letter (for example, `acmesso`). `oidc` is reserved for Camunda's built-in provider. You can't change this after you save the configuration. | Yes                        |
| **Display name**         | The name shown to users on the cluster's sign-in screen, alongside Camunda's built-in provider (labeled **Camunda**).                                                                                                                      | Yes                        |
| **Issuer URL**           | Your IdP's OIDC issuer URL. Camunda validates this against your provider's discovery document when you save. The issuer must be reachable from the public internet.                                                                        | Yes                        |
| **Client ID**            | The client ID from [step 2](#step-2-register-an-application-in-your-idp).                                                                                                                                                                  | Yes                        |
| **Client secret**        | The client secret from [step 2](#step-2-register-an-application-in-your-idp). Stored securely and never displayed again. When you edit an existing configuration, leave this blank to keep the current secret.                             | Yes on first configuration |
| **Scopes**               | Space-separated OIDC scopes to request. Defaults to `openid profile`.                                                                                                                                                                      | No                         |
| **Username claim**       | The access token claim Camunda uses as the username. Defaults to `sub`.                                                                                                                                                                    | No                         |
| **Client ID claim**      | The access token claim Camunda uses to identify machine-to-machine (M2M) clients. See [considerations for Microsoft Entra ID](#considerations-for-microsoft-entra-id) before you set this.                                                 | No                         |
| **Audiences**            | Space-separated audience (`aud`) values Camunda accepts in tokens from this provider.                                                                                                                                                      | No                         |
| **Additional JWKS URLs** | Space-separated HTTPS URLs, for providers that publish more than one JSON Web Key Set (JWKS) endpoint (for example, Ping Identity).                                                                                                        | No                         |

Confirm the checkbox acknowledging the lockout risk, then click **Save**.

:::warning
A misconfigured identity provider can prevent its users from signing in. Camunda's built-in provider remains available as a fallback on the sign-in screen, so test your configuration with a non-critical account before relying on it for all users.
:::

## Enable, edit, or remove the configuration

- **Enable** the toggle to let users sign in through the configured provider. Enabling or disabling this setting restarts your cluster; your cluster is briefly unavailable while it restarts.
- **Disable** the toggle to stop accepting sign-ins from your provider. Camunda retains the configuration and client secret, so you can re-enable it later without entering the details again.
- **Edit** the configuration to change any field. Leave **Client secret** blank to keep the current secret. Saving an edit doesn't immediately restart the cluster: the new secret syncs to the cluster in the background, which can take up to a minute.
- **Delete configuration** permanently removes the provider configuration and its client secret, and restarts your cluster. To use the provider again, enter the full configuration and a new client secret.

## Manage the external identity provider with the Administration API

You can also configure, change, and remove the external identity provider of a cluster with the [Administration API](/apis-tools/administration-api/administration-api-reference.md). Use the API to automate the setup, for example from an infrastructure pipeline.

The cluster version requirement in the [prerequisites](#prerequisites) also applies to the API. A cluster has at most one external identity provider.

### Create an API client

1. Create Administration API client credentials as described in [authentication](/apis-tools/administration-api/authentication.md#generate-a-token).
1. In the **Cluster** scope group, select the scopes the client needs:

   | Scope      | Allows the client to                                                                            |
   | ---------- | ----------------------------------------------------------------------------------------------- |
   | **Get**    | Read the external identity provider of a cluster.                                               |
   | **Update** | Create, change, and delete the external identity provider, and set or rotate its client secret. |

1. Request an access token for the client. See [generate a token](/apis-tools/administration-api/authentication.md#generate-a-token).

### Endpoints

All endpoints use the base URL `https://api.cloud.camunda.io`. Replace `<cluster-id>` with the ID of your cluster, and `<name>` with the name (identifier) of the provider. The `curl` examples read the cluster ID from `CLUSTER_ID` and the access token from `ACCESS_TOKEN`.

| Action                        | Method   | Path                                                     | Required scope |
| ----------------------------- | -------- | -------------------------------------------------------- | -------------- |
| List the providers            | `GET`    | `/clusters/<cluster-id>/external-idps`                   | **Get**        |
| Get a provider                | `GET`    | `/clusters/<cluster-id>/external-idps/<name>`            | **Get**        |
| Create or replace a provider  | `PUT`    | `/clusters/<cluster-id>/external-idps/<name>`            | **Update**     |
| Change fields of a provider   | `PATCH`  | `/clusters/<cluster-id>/external-idps/<name>`            | **Update**     |
| Set or rotate a client secret | `PUT`    | `/clusters/<cluster-id>/external-idps/<name>/credential` | **Update**     |
| Delete a provider             | `DELETE` | `/clusters/<cluster-id>/external-idps/<name>`            | **Update**     |

The list endpoint returns an array with zero or one provider. For the full request and response schemas, see the [Administration API reference](https://console.cloud.camunda.io/customer-api/openapi/docs/#/).

The `<name>` follows the same rules as the **Name (identifier)** field in Console: lowercase letters and digits, starting with a letter, at most 63 characters, and not `oidc`. You can't rename a provider. To use another name, delete the provider and create it again.

### Status codes

The status codes in the following table apply to all six endpoints. The sections for each endpoint list the other status codes.

| Status | Meaning                                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `403`  | The client doesn't have the required scope, or the cluster belongs to a different organization. A write to a cluster of an expired trial organization also returns `403`. |
| `404`  | The cluster doesn't exist, or the cluster has no provider with this name.                                                                                                 |
| `409`  | A restore of the cluster is in progress, or another change of the provider of this cluster is running. Send the request again after a minute.                             |

### Get the redirect URI with the API

Your IdP needs the redirect URI of the cluster, as described in [step 2](#step-2-register-an-application-in-your-idp). The Administration API doesn't return the redirect URI, but you can build it from the cluster's Operate link. The result is the same value that Console shows in [step 1](#step-1-get-the-clusters-redirect-uri).

1. Get the cluster with `GET /clusters/<cluster-id>`. This call needs the **Get** scope of the **Cluster** scope group.
1. Read `links.operate`, for example `https://bru-2.operate.camunda.io/<cluster-id>`. The first part of the host name is the region ID, in this example `bru-2`.
1. Build the redirect URI as `https://<region-id>.api.camunda.io/sso-callback?uuid=<cluster-id>`.

The following script prints the redirect URI. It needs [jq](https://jqlang.org/):

```bash
REGION_ID=$(curl --silent --fail "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}" \
  | jq --raw-output '.links.operate | split("/")[2] | split(".")[0]')
echo "https://${REGION_ID}.api.camunda.io/sso-callback?uuid=${CLUSTER_ID}"
```

While Camunda creates the cluster, `links.operate` has no value. Wait until the cluster is created, then run the script again.

### Create a provider with the API

Send the full configuration and the client secret in one request. Camunda stores the client secret first, and then saves the provider:

```bash
curl --request PUT "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}/external-idps/acmesso" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}" \
  --header "Content-Type: application/json" \
  --data '{
    "protocol": "oidc",
    "enabled": true,
    "clientName": "Acme SSO",
    "issuerUri": "https://login.acme.com/realms/camunda",
    "clientId": "camunda-prod",
    "scopes": ["openid", "profile", "email"],
    "usernameClaim": "preferred_username",
    "credential": { "type": "client_secret", "clientSecret": "<client-secret>" }
  }'
```

The fields match the fields in [step 3](#step-3-configure-the-identity-provider-in-console):

| Field                  | Description                                                                                                                                                                                                                                            | Required                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `protocol`             | Always `oidc`.                                                                                                                                                                                                                                         | Yes                                              |
| `enabled`              | `true` lets users sign in through the provider. `false` saves the configuration without using it. A change to this value restarts your cluster, as described in [enable, edit, or remove the configuration](#enable-edit-or-remove-the-configuration). | Yes                                              |
| `clientName`           | The **Display name**: the name shown to users on the cluster's sign-in screen.                                                                                                                                                                         | Yes                                              |
| `issuerUri`            | The **Issuer URL**. An absolute `https` URL without credentials, a query string, or a fragment. Camunda checks your provider's discovery document before it saves the provider.                                                                        | Yes                                              |
| `clientId`             | The **Client ID** from [step 2](#step-2-register-an-application-in-your-idp).                                                                                                                                                                          | Yes                                              |
| `credential`           | The client secret, as `{ "type": "client_secret", "clientSecret": "<client-secret>" }`. If you leave it out, Camunda keeps the stored client secret.                                                                                                   | Yes, to turn on a provider with no stored secret |
| `scopes`               | An array of OIDC scopes to request. Defaults to `openid` and `profile`.                                                                                                                                                                                | No                                               |
| `usernameClaim`        | The access token claim Camunda uses as the username. Defaults to `sub`.                                                                                                                                                                                | No                                               |
| `clientIdClaim`        | The access token claim Camunda uses to identify machine-to-machine (M2M) clients. See [considerations for Microsoft Entra ID](#considerations-for-microsoft-entra-id).                                                                                 | No                                               |
| `preferUsernameClaim`  | `true` makes a token that has both the username claim and the client ID claim sign in as a user, not as a client. Use it with `clientIdClaim`, if your provider adds that claim to user tokens too, as Microsoft Entra ID does with `azp`.             | No                                               |
| `audiences`            | An array of audience (`aud`) values Camunda accepts in tokens from this provider. At most 20 values, without whitespace or commas.                                                                                                                     | No                                               |
| `additionalJwkSetUris` | An array of additional `https` JSON Web Key Set (JWKS) URLs. At most 10 URLs.                                                                                                                                                                          | No                                               |

No text field can contain `${` or `$(`.

A `PUT` to an existing provider replaces its whole configuration. An optional field you leave out is removed. To change single fields, use [`PATCH`](#change-fields-of-a-provider-with-the-api).

The API returns the following status codes:

| Status | Meaning                                                                                                                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200`  | Camunda saved the provider. The body contains the provider, without the client secret.                                                                                                                                                                            |
| `400`  | The request body isn't valid, the [issuer check](#troubleshooting) failed, the cluster doesn't meet the [prerequisites](#prerequisites), or the request turns the provider on with no stored client secret and no `credential`. The response describes the cause. |
| `409`  | The cluster already has a provider with a different name. Delete that provider first.                                                                                                                                                                             |
| `412`  | The secret store of the cluster isn't ready. See [troubleshoot the Administration API](#troubleshoot-the-administration-api).                                                                                                                                     |

### Get a provider with the API

```bash
curl --request GET "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}/external-idps/acmesso" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}"
```

The response contains the same fields as the `PUT` request. It never contains the client secret. Instead, `credential` shows when the client secret was last set:

```json
{
  "clientName": "Acme SSO",
  "issuerUri": "https://login.acme.com/realms/camunda",
  "clientId": "camunda-prod",
  "scopes": ["openid", "profile", "email"],
  "usernameClaim": "preferred_username",
  "name": "acmesso",
  "protocol": "oidc",
  "enabled": true,
  "credential": {
    "type": "client_secret",
    "updatedAt": "2026-12-03T09:12:00.000Z"
  }
}
```

If the response has no `credential` field, the API has no record of a stored client secret. Before you turn on such a provider with the API, [set its client secret](#set-or-rotate-the-client-secret-with-the-api).

### Change fields of a provider with the API

Send only the fields you want to change. A field you leave out keeps its value. An array replaces the whole array. For example, to turn off the provider and keep its configuration:

```bash
curl --request PATCH "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}/external-idps/acmesso" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}" \
  --header "Content-Type: application/json" \
  --data '{ "enabled": false }'
```

- A request that changes only `enabled` doesn't run the issuer check.
- To turn on the provider with the API, a client secret must be stored. Console only needs a saved configuration.
- To remove an optional field, send the full configuration without the field with `PUT`.

The API returns `200` and the provider. It returns `400` for the same causes as the `PUT` request.

### Set or rotate the client secret with the API

```bash
curl --request PUT "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}/external-idps/acmesso/credential" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}" \
  --header "Content-Type: application/json" \
  --data '{ "type": "client_secret", "clientSecret": "<new-client-secret>" }'
```

The API returns `204` when it stored the new client secret. The new secret syncs to the cluster in the background, which can take up to a minute. The API returns `412` if the secret store of the cluster isn't ready.

### Delete a provider with the API

```bash
curl --request DELETE "https://api.cloud.camunda.io/clusters/${CLUSTER_ID}/external-idps/acmesso" \
  --header "Authorization: Bearer ${ACCESS_TOKEN}"
```

The API returns `204`. Camunda removes the provider configuration and its client secret, and restarts your cluster. To stop sign-ins through the provider and keep its configuration, set `enabled` to `false` with [`PATCH`](#change-fields-of-a-provider-with-the-api) instead.

### Troubleshoot the Administration API

For errors of the issuer check, see [troubleshooting](#troubleshooting). The API can also return the following errors.

#### "Cannot enable the external identity provider before its client secret is stored. Send the secret in the same request, or store it first."

The request turns on the provider, and Camunda has no client secret for it. Add `credential` to the `PUT` request, or [set the client secret](#set-or-rotate-the-client-secret-with-the-api) first and send the request again.

#### "This cluster already has the external identity provider '...'. Delete it first."

A cluster has at most one provider, and its name can't change. Use the name of the existing provider, or [delete the provider](#delete-a-provider-with-the-api) and create it again with the new name.

#### "This cluster has no secret store provisioned yet. Save any other cluster setting to trigger provisioning, then retry."

Camunda hasn't set up the secret store of the cluster yet. This can happen on a cluster that hasn't changed since before the secret store existed. Change and save any other setting of the cluster, for example in Console, and send the request again.

#### "An external identity provider (BYOIDP) cannot be enabled while App Integrations is enabled on this cluster"

You can't turn on an external identity provider while App Integrations is on for the cluster. Turn off App Integrations for the cluster, and send the request again.

#### "Another change of the external identity provider of this cluster is running. Try again in a minute."

Another request, from Console or the API, is changing the provider of this cluster. Wait a minute, and send the request again.

## Map claims to roles, groups, and authorizations

The external identity provider configuration has no groups claim. Instead, use [mapping rules](/components/admin/mapping-rules.md) in the Orchestration Cluster Admin UI to map claims from your provider's access tokens to [roles](/components/admin/role.md), [groups](/components/admin/group.md), [tenants](/components/admin/tenant.md), or [authorizations](/components/concepts/access-control/authorizations.md). Mapping rules become available in Admin as soon as you configure an external identity provider for the cluster.

## Considerations for Microsoft Entra ID

Console doesn't let you change the order Camunda uses to resolve a token to a user or to a client. By default, Camunda checks the **Client ID claim** first: if the claim is present in a token, Camunda treats the request as coming from a client; otherwise, it falls back to the **Username claim**.

Microsoft Entra ID includes an `azp` (authorized party) claim in both user and application tokens. If you set **Client ID claim** to `azp`, user sign-ins can be misidentified as client authentications. Leave **Client ID claim** blank unless you specifically need machine-to-machine (M2M) authentication through this provider, and if you do set it, use a claim that only appears in your application tokens.

## Known limitations

- **Same username across providers resolves to the same principal.** If a user has an account with the same username in your IdP and in Camunda's built-in provider, Operate, Tasklist, and Admin treat them as the same principal for authorization purposes. User-tied setups (one role or authorization per specific username) work as expected. Group- or mapping-rule-based assignments that assume the two providers' users are distinct may not behave as expected.
- **Built-in mapping rules remain editable.** Mapping rules that Camunda manages for internal purposes, such as the **Support Access** mapping rule, remain visible and editable by cluster admins once you configure an external identity provider. Changes to these rules either self-restore on the next pod restart, or require Camunda Support to use the built-in provider to sign in and revert them. Avoid editing these rules.
- **Issuer URL must be a public, plain HTTPS address.** Camunda requires an issuer URL that's reachable from the public internet, uses `https`, and contains no credentials, query string, or fragment. An internal, VPN-only, or non-routable address, or a URL that doesn't meet this format, is rejected before Camunda attempts to contact your provider.

## Troubleshooting

### "The issuer did not answer at its discovery endpoint. Make sure that the URL is correct, and that the provider is reachable from the internet."

Camunda couldn't reach the discovery endpoint derived from your issuer URL. Confirm the issuer URL is correct and that your provider's discovery endpoint is reachable from the internet.

### "The issuer URL does not match the provider's configuration..."

The issuer that your provider's discovery document returns doesn't exactly match the issuer URL you entered. A common cause is copying a URL from the wrong tenant or environment. Copy the issuer URL directly from your provider, including its exact path.

### "The provider's configuration is missing authorization_endpoint, token_endpoint, jwks_uri."

Your provider's discovery document doesn't include one or more endpoints OIDC discovery requires. Confirm your IdP fully supports OIDC discovery, and that the issuer URL points at the correct tenant or realm.

### The issuer URL is rejected before Camunda even checks for a provider

Camunda also rejects an issuer URL that doesn't use `https`, contains credentials, or contains a query string or a fragment. Remove these from the URL and try again.

## Further resources

- [Connect Admin to an identity provider](/self-managed/components/orchestration-cluster/admin/connect-external-identity-provider.md): the Self-Managed equivalent configuration, including concepts like redirect URI resolution and principal identification that also apply here.
- [Mapping rules](/components/admin/mapping-rules.md)
- [Authorizations](/components/concepts/access-control/authorizations.md)
- [Connect to an identity provider](/components/concepts/access-control/connect-to-identity-provider.md): organization-level SSO for Camunda Hub, Console, and Web Modeler.
