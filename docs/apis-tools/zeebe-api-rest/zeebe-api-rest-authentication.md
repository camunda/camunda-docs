---
id: zeebe-api-rest-authentication
title: "Authentication"
description: "Describes authentication options that can be used to access Zeebe REST API."
---

:::warning
The Zeebe REST API is removed in Camunda 8.11. Requests to its topology and user task endpoints are [redirected to `/v2`](/reference/announcements-release-notes/8110/8110-announcements.md#zeebe-rest-api-v1-redirect). Use the Orchestration Cluster REST API instead. See the [Orchestration Cluster REST API migration documentation](/apis-tools/migration-manuals/migrate-to-camunda-api.md).
:::

The Zeebe REST API uses the same authentication mechanism as the [Orchestration Cluster REST API](../orchestration-cluster-api-rest/orchestration-cluster-api-rest-authentication.md).

If your environment uses **OIDC-based authentication**, obtain an access token following [Using a token (OIDC/JWT)](../orchestration-cluster-api-rest/orchestration-cluster-api-rest-authentication.md#using-a-token-oidcjwt).

If **no authentication is configured** (for example, for local development), see [No authentication (local development)](../orchestration-cluster-api-rest/orchestration-cluster-api-rest-authentication.md#no-authentication-local-development).

When making requests to Zeebe, replace the base URL used in examples with your Zeebe API URL.

Example:

```bash
curl "$ZEEBE_BASE_URL/v2/topology" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

#### Token expiration

Access tokens expire according to the `expires_in` property of a successful authentication response. After this duration, in seconds, you must request a new access token.
