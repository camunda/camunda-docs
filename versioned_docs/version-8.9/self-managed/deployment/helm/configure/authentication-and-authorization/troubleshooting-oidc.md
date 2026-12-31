---
id: troubleshooting-oidc
sidebar_label: Troubleshoot OIDC authentication
title: Troubleshoot OIDC authentication
description: "Common issues and solutions when configuring OIDC authentication for Camunda 8 Self-Managed."
---

This page provides solutions to common issues encountered when configuring OIDC authentication for Camunda 8 Self-Managed.

## Invalid redirect_uri

**Observed behavior:** During login, your OIDC provider shows "Invalid redirect_uri".

**Why this happens:** The `redirectUrl` in Helm values doesn't match an allowed redirect URI configured in your OIDC provider.

**How to fix:**

1. Open the browser's developer tools (F12) and check the `redirect_uri` parameter sent to your OIDC provider.
2. Ensure this exact URI is configured in your OIDC provider's allowed redirect URIs.
3. Update `redirectUrl` in Helm values to match how users actually access the component.

:::info Common misconfiguration
Use `http://localhost:8080` in Helm values when users access via `https://camunda.example.com/orchestration`.
:::

## Standard flow is disabled for the client

**Observed behavior:** Logging in to the Orchestration Cluster fails, and you see an error similar to:

```text
{"type":"about:blank","title":"Internal Server Error","status":500,"detail":"[unauthorized_client] Client is not allowed to initiate browser login with given response_type. Standard flow is disabled for the client.","instance":"/orchestration/sso-callback"}
```

**Why this happens:** The OIDC client configured for the Orchestration Cluster doesn't have the Authorization Code Flow enabled. Orchestration Cluster web applications require this flow for browser-based user login. This often occurs after upgrading from 8.7, where the reused `zeebe` client handled only machine-to-machine access and didn't need the flow.

**How to fix:**

1. In your identity provider, open the client used for the Orchestration Cluster OIDC configuration.
2. Enable the Authorization Code Flow for the client. In Keycloak, enable the **Standard flow** option for the client.
3. Retry the login.

## Invalid audience

**Observed behavior:** Logs show "Invalid token" or "Audience mismatch" errors.

**Why this happens:** The `audience` parameter doesn't match the `aud` claim in tokens.

**How to fix:**

1. Obtain and decode a token:

   ```bash
   curl -X POST '<token-endpoint>' \
     -d 'client_id=<client-id>' \
     -d 'client_secret=<client-secret>' \
     -d 'grant_type=client_credentials' | jq -r '.access_token' | \
     cut -d'.' -f2 | base64 -d | jq '.aud'
   ```

2. Update the `audience` parameter in Helm values to match this value.
3. Redeploy Camunda.

:::note
Some providers, such as Keycloak, may not include the appropriate audience by default. Consult your provider's documentation on configuring token audiences. For Keycloak, see [External Keycloak](./external-keycloak.md).
:::

## UserInfo endpoint rejects the access token

**Observed behavior:** Before Camunda 8.9.22, logging in to the Orchestration Cluster fails with a 500 error, and logs show:

```text
invalid_user_info_response
```

Starting in Camunda 8.9.22, login succeeds instead, and logs show a warning similar to:

```text
OIDC /userinfo call failed for registration '<registration-id>' (invalid_user_info_response): <message>; continuing login with ID token claims only
```

Any claims that would normally come from the `/userinfo` response, and aren't already present in the ID token, are missing from the session.

**Why this happens:** Your identity provider's `/userinfo` endpoint rejected the access token Camunda sent it, most often because of an audience mismatch. This is structural for several identity providers, not a misconfiguration:

- **Microsoft Entra:** UserInfo is served by Microsoft Graph, which requires an access token whose audience is Microsoft Graph, never the Camunda client. The documented Entra scopes include `<CLIENT_UUID>/.default`, which always produces this mismatch. See [Ensure Entra prerequisites](./microsoft-entra.md#ensure-entra-prerequisites).
- **Auth0, Okta, and PingFederate:** The same rejection occurs whenever the access token is bound to an `audience` other than the provider's own UserInfo endpoint.

**How to fix:**

1. **On Camunda 8.9.22 and later:** No fix is needed. Login continues using only the claims from the ID token. Camunda 8.9 has no per-provider override to restore the previous hard-failure behavior; if a provider's authorization-relevant claims (for example, group membership) are only available from UserInfo, upgrade to Camunda 8.10 or later, which adds [`user-info-required`](/self-managed/components/orchestration-cluster/core-settings/configuration/properties.md#camundasecurityauthenticationoidc) for this case.
2. **On an earlier patch:** Upgrade to 8.9.22 or later. Until you can upgrade, set `user-info-enabled: false` for the affected provider to skip the UserInfo call and avoid the failure; this also removes any claims UserInfo would have added.

## Insufficient permissions

**Observed behavior:** You authenticate, but Camunda shows "Insufficient permissions".

**Why this happens:** Your account hasn't been granted access via mapping rules.

**How to fix:** In Management Identity, create a mapping rule that matches your claim values and assign the appropriate role. See [Managing mapping rules](/self-managed/components/management-identity/mapping-rules.md) for more details.

## Claim not found

**Observed behavior:** Logs show "Claim not found" or "Required claim missing" errors.

**Why this happens:** The configured claim name doesn't exist in tokens issued by your provider.

**How to fix:**

1. Decode a token to see available claims. See [JWT token claims reference](./jwt-token-claims.md) for instructions.
2. Update `usernameClaim` or `clientIdClaim` in Helm values to match the actual claim names.
3. Redeploy Camunda.

**Common alternatives:**

- User claims: `email`, `preferred_username`, `sub`
- Client claims: `client_id`, `azp`, `appid`.

For a complete list of common claim patterns by provider, see [JWT token claims reference](./jwt-token-claims.md#common-claim-patterns-by-provider).

## Pods not starting

**Observed behavior:** Pods remain in `Pending`, `CrashLoopBackOff`, or `Error` states.

**Why this happens:** Required secrets are missing, PostgreSQL is still initializing, or there are configuration typos in OIDC URLs.

**How to fix:**

1. Inspect pod events and status with `kubectl describe pod <pod-name> -n camunda` and `kubectl logs <pod-name> -n camunda`.
2. Check component logs with `kubectl logs -n camunda deployment/<component-name> -f` and search for keywords: `auth`, `token`, `oidc`, `401`, `403`.

## Request header is too large

**Observed behavior:** Logging in to Management Identity fails and the browser shows a Tomcat error page, for example `HTTP Status 400 – Bad Request`.

Management Identity logs contain messages similar to:

```text
o.a.coyote.http11.Http11Processor : Error parsing HTTP request header
Note: further occurrences of HTTP request parsing errors will be logged at DEBUG level.

java.lang.IllegalArgumentException: Request header is too large
    at org.apache.coyote.http11.Http11InputBuffer.fill(Http11InputBuffer.java:765)
    ...
```

**Why this happens:** When using an external OIDC provider (for example, Microsoft Entra ID), the access token and related cookies (such as `IDENTITY_JWT`, `IDENTITY_REFRESH_JWT`, and Optimize cookies) can make the HTTP request header larger than the default limit of the embedded application server (Tomcat).

By default, Tomcat rejects requests whose headers exceed this limit (typically 8 KB). As a result, the request never reaches Camunda, and the login fails with request header is too large.

**How to fix:**

Increase the maximum allowed HTTP request header size for the Identity service.

1. Configure the Spring Boot property `server.max-http-request-header-size` (via the `SERVER_MAXHTTPREQUESTHEADERSIZE` environment variable) to a value higher than the default, for example 40KB.

2. If you are using the Helm chart, set this environment variable on the Identity deployment in your `values.yaml`, similar to other Identity environment variables:

   ```yaml
   identity:
     env:
       - name: SERVER_MAXHTTPREQUESTHEADERSIZE
         value: "40KB"
   ```

3. Upgrade or redeploy the release so the new environment variable takes effect.

## Login redirect loop

**Observed behavior:** After you sign in at your identity provider, the browser returns to the Camunda component and is sent back to the identity provider again, repeatedly, until the browser stops with an error such as `ERR_TOO_MANY_REDIRECTS`.

**Why this happens:** Several different problems produce the same symptom. Work through the checks and causes below to identify which one applies to you.

**How to fix:**

1. Inspect the redirect in your browser. Open the developer tools, select the **Network** tab, enable **Preserve log**, and reproduce the loop. Find the request to your identity provider's authorization endpoint and read its `redirect_uri` query parameter. It must exactly match a redirect URI registered for the application at your identity provider, and it must start with the address users type into the browser.
1. Check the `Location` header that the component returns. See the TLS cause below for an example.
1. Raise the security log level for the Orchestration Cluster, reproduce the loop, and read the logs:

   ```yaml
   orchestration:
     env:
       - name: LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_SECURITY
         value: "DEBUG"
   ```

   From Camunda 8.9.12, you can also set `camunda.security.authentication.oidc.diagnostics.enabled` to `true` (environment variable `CAMUNDA_SECURITY_AUTHENTICATION_OIDC_DIAGNOSTICSENABLED`) and set the log level of `io.camunda.authentication.filters` to `DEBUG` (environment variable `LOGGING_LEVEL_IO_CAMUNDA_AUTHENTICATION_FILTERS`). Camunda then logs the redirect URI it sends and expects, and warns about a redirect URI mismatch or a callback without a valid session. Disable diagnostics when you finish.

1. Check each of the following causes.

   **The redirect URL doesn't match how users reach the component.** The `redirectUrl` in your Helm values, or the redirect URI registered at your identity provider, differs from the address users open in the browser, for example `http://localhost:8080` instead of `https://camunda.example.com/orchestration`. See [Invalid redirect_uri](#invalid-redirect_uri).

   **Your Microsoft Entra app registration issues v1.0 tokens.** Entra then returns tokens Camunda can't validate, and the login starts again. Set `requestedAccessTokenVersion` to `2` in the app registration manifest. See [Create applications in Entra](./microsoft-entra.md#create-applications-in-entra).

   **TLS is terminated at the ingress.** A request for the component's context path without a trailing slash, for example `https://camunda.example.com/orchestration`, can be redirected to `http://camunda.example.com/orchestration/`. The browser leaves HTTPS, and the login can fail to complete. Check the redirect:

   ```bash
   curl -sI https://camunda.example.com/orchestration
   ```

   If the `location` header starts with `http://`, you are affected. This is tracked in [camunda/camunda#74023](https://github.com/camunda/camunda/issues/74023) and has no fix in a patch release yet. Use one of these workarounds:

   - Always open the component with a trailing slash, for example `https://camunda.example.com/orchestration/`.
   - Set the Spring Boot property `server.tomcat.use-relative-redirects` to `true` (environment variable `SERVER_TOMCAT_USERELATIVEREDIRECTS`) on the affected component, so the redirect keeps the scheme of the original request.
   - Or set `server.tomcat.redirect-context-root` to `false` (environment variable `SERVER_TOMCAT_REDIRECTCONTEXTROOT`) on the affected component.

   Set the variable through the component's `env` Helm value, for example `orchestration.env`, and repeat the `curl` command to confirm the `location` header now keeps `https://` or is a relative path. The effect of each setting differs by component and version.

   **The callback arrives without a valid session.** The identity provider returns the user to the component, but the session that the component created when the login started is missing, so the component starts a new login. Behind a reverse proxy, the usual reasons are:

   - The proxy doesn't forward `X-Forwarded-Proto`, `X-Forwarded-Host`, and `X-Forwarded-Port`, so Camunda builds the external URL from the proxy-to-pod request instead of the one the browser used.
   - The browser doesn't send the session cookie back on the callback. In your browser's developer tools, check the cookie's `SameSite`, `Secure`, and `Domain` attributes, and confirm the user reaches the login and the callback on the same external host name and scheme.
