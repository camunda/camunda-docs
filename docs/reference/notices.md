---
id: notices
title: "Security notices"
description: "Read the latest Camunda security notices published after fixes are made available."
toc_max_heading_level: 2
---

import PageDescription from '@site/src/components/PageDescription';
import NoticesFilter from '@site/src/components/NoticesFilter';
import RssTip from '@site/src/components/ReleaseVersions/RssTip';

<PageDescription />

<RssTip
  feedUrl="pathname:///rss/security/notices.xml"
  title="Subscribe to security notices"
  description="security updates and get automatic notifications when new security notices are published"
/>

## Report a security issue or vulnerability

Report security vulnerabilities to Camunda immediately, following the instructions at [Camunda Security](https://camunda.com/security#report-a-vulnerability).

:::info
To learn more about security at Camunda, including our security policy, security issue management, and more, see [Camunda.com/security](https://camunda.com/security).
:::

## Understand affected and fixed versions

Each security notice lists affected and fixed versions by Camunda component (for example, Zeebe, Operate, Tasklist, Identity, Optimize, and Hub), not by Helm chart version. The Helm chart has its own version, tracked separately from the component versions it deploys.

For Camunda 8.8 and later, the Orchestration Cluster unifies Zeebe, Operate, and Tasklist, so these components share the same version number.

To check whether your Helm deployment is affected:

1. Identify the Helm chart version you are running.
1. In the [Helm chart version matrix](https://helm.camunda.io/camunda-platform/version-matrix/), find the component versions that the chart deploys.
1. Compare those component versions with the affected and fixed versions listed in the notice.

<NoticesFilter>

## Browse security notices

Search or filter security notices to find those that affect your components and versions. Notices are listed newest first.

</NoticesFilter>

## Notice 119

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster
- Camunda Optimize

Only installations that enable Spring's content-based versioning of static resources are affected. It is disabled by default.

### Impact

The Orchestration Cluster and Optimize use a version of Spring Framework that is vulnerable to [CVE-2026-59451](https://www.cve.org/CVERecord?id=CVE-2026-59451), a regular expression denial of service. When content-based versioning of static resources is enabled, a request with a crafted URL takes a disproportionate amount of CPU time. An unauthenticated attacker can send several such requests at the same time and degrade the availability of the component. The vulnerability is in Spring Framework, not in Camunda code. It doesn't allow data access or code execution.

Camunda and its Helm chart don't enable this feature, so default installations are not exploitable. An installation is only exposed if you enabled the feature yourself through Spring Boot configuration.

Camunda 8 SaaS is not affected. Identity is not affected.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster and Optimize ≤ 8.10.14, ≤ 8.9.31, 8.11.0-alpha1, or 8.11.0-alpha2

and you set `spring.web.resources.chain.strategy.content.enabled` to `true`, for example in a configuration file or with the environment variable `SPRING_WEB_RESOURCES_CHAIN_STRATEGY_CONTENT_ENABLED`.

Camunda 8.6, 8.7, and 8.8 also use an affected version of Spring Framework. No Camunda release with a fix is available for these versions yet. If you enabled the feature on one of them, apply the interim mitigation.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster and Optimize 8.10.15, 8.9.32

The fix will also be part of an upcoming 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**: Remove `spring.web.resources.chain.strategy.content.enabled` from your configuration, or set it to `false`, and restart the component.

## Notice 118

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster 8.9 and 8.10, and 8.11 alpha releases, with the MCP server enabled

### Impact

The [Orchestration Cluster MCP Server](/apis-tools/orchestration-cluster-api-mcp/orchestration-cluster-api-mcp-overview.md) uses a version of the Spring AI MCP transport that is vulnerable to [CVE-2026-59493](https://www.cve.org/CVERecord?id=CVE-2026-59493). The transport reads the whole body of a request into memory without a size limit. An attacker can send a very large request to an MCP endpoint and make the Orchestration Cluster run out of heap memory (denial of service). The vulnerability is in Spring AI, not in Camunda code. It doesn't allow data access or code execution.

The attacker must be able to reach an MCP endpoint. The MCP server uses the same authentication as the Orchestration Cluster REST API:

- If the API requires authentication, the attacker needs valid credentials.
- If the API is unprotected (`camunda.security.authentication.unprotected-api: true`), the attacker needs no credentials.

The MCP server is disabled by default, except in Camunda 8 Run and Docker Compose, where it is enabled by default. In Camunda 8 Run, the API also doesn't require authentication by default.

A reverse proxy or ingress that limits the size of request bodies blocks the attack, but only for connections through it.

This issue affects Camunda 8 Self-Managed installations with the MCP server enabled and Camunda 8 SaaS clusters with **MCP Support** enabled.

Camunda 8.8 and earlier don't include the MCP server and are not affected. Optimize and Identity are not affected.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.14, ≤ 8.9.31, 8.11.0-alpha1, or 8.11.0-alpha2

and the MCP server is enabled (`camunda.mcp.enabled: true`).

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.15, 8.9.32

With the fix, the MCP server rejects requests larger than 16 MiB with the HTTP status `413`.

The fix will also be part of an upcoming 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

On Camunda 8 SaaS, the fix is in generations 8.9+gen32 and 8.10+gen14.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- If you don't need the MCP server, disable it with `camunda.mcp.enabled: false`.
- If you need it, require authentication for the API, and limit the size of request bodies in the reverse proxy or ingress. Make sure that clients can't bypass the proxy.

## Notice 117

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Zeebe (8.7 and earlier)

### Impact

The Zeebe gateway's gRPC API uses a version of the Netty HTTP/2 codec that is vulnerable to [CVE-2026-147423](https://www.cve.org/CVERecord?id=CVE-2026-147423). When a client sends an invalid HTTP/2 header name, Netty processes that name as a format pattern while it builds the error message. With a crafted header name of a few bytes, a client can make the gateway allocate a very large amount of memory and use a lot of CPU time. The connection stays open, so the client can repeat this until the gateway runs out of heap memory (denial of service).

The default configuration is affected. The attack doesn't require authentication: it happens before any gRPC call is processed, so Camunda's authentication and authorization checks don't apply. TLS doesn't prevent it unless clients must present a certificate (mTLS). The vulnerability doesn't allow data access or code execution.

The REST API, Operate, Tasklist, Optimize, and Identity are not affected.

This issue affects Camunda 8 Self-Managed installations where clients can open HTTP/2 connections to the gateway's gRPC port directly, or through a load balancer that forwards the connection without terminating HTTP/2 (for example, an L4 load balancer or TLS passthrough).

Camunda 8 SaaS is not affected: the ingress in front of the gateway terminates HTTP/2 and rejects invalid header names, so they don't reach the gateway.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
- Camunda Orchestration Cluster 8.11.0-alpha1 or 8.11.0-alpha2
- Camunda Zeebe ≤ 8.7.47 or ≤ 8.6.44

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50
- Camunda Zeebe 8.7.48, 8.6.45

The fix will also be part of the next 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- Expose the gateway's gRPC port only through a reverse proxy or ingress that terminates HTTP/2 and rejects invalid header names, or keep it reachable only from the clients that need it.
- Use network policies to restrict access to the gRPC port.
- Require client certificates (mTLS) on the gRPC API.

## Notice 116

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)

### Impact

The Orchestration Cluster uses a version of the Netty network library that is vulnerable to [CVE-2026-147409](https://www.cve.org/CVERecord?id=CVE-2026-147409). A race condition in Netty's default memory allocator can give a network buffer more memory than was reserved for it. Data written to that buffer can then overwrite other buffers, possibly those of other connections, or memory outside of Netty. This can corrupt data or crash the component (denial of service).

The gRPC API of the Zeebe gateway uses this allocator, so the default configuration is affected. An attacker doesn't need a Camunda account to send network traffic to the gRPC port.

Exploiting the vulnerability is difficult. It depends on very rare thread timing that an attacker can't control directly. The reporter of the vulnerability only reproduced it by forcing that timing with special tooling, not under regular load.

Camunda Zeebe, Operate, and Tasklist 8.7 and earlier are not affected, because the Netty version they use doesn't enable this allocator by default. The same applies to Orchestration Cluster 8.8.42 and earlier.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or 8.8.43 to 8.8.49
- Camunda Orchestration Cluster 8.11.0-alpha1 or 8.11.0-alpha2

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50

The fix will also be part of the next 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- Switch Netty to its other pooled allocator, which isn't vulnerable: add `-Dio.netty.allocator.type=pooled` to the `JDK_JAVA_OPTIONS` environment variable, and restart the component. Keep any value that is already set.
- Use network policies to restrict access to the gRPC port to the clients that need it.

## Notice 115

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Optimize (8.8 and later)
- Camunda Zeebe, Operate, and Tasklist (8.7 and earlier)

Only installations that serve these components under a context path other than the root path are affected.

### Impact

The embedded Apache Tomcat server of the affected components is vulnerable to [CVE-2026-137599](https://www.cve.org/CVERecord?id=CVE-2026-137599), a flaw in how Tomcat normalizes the context path of a request. When an application runs under a context path other than the root path `/`, Tomcat computes the context path from the raw request URI each time the application reads it. For a crafted request URI, this computation takes cubic time. The vulnerability is in Apache Tomcat, not in Camunda code.

An attacker who can send HTTP requests to an affected component can use a single crafted request of a few kilobytes to keep one CPU core busy for tens of seconds. A steady stream of such requests exhausts the CPU and the request threads of the component, so its REST API and web interface stop responding (denial of service). The attack doesn't require authentication, because the context path is computed before Camunda's authentication and authorization checks run. The vulnerability doesn't allow data access or code execution.

Camunda reproduced the issue on the Zeebe gateway of Camunda 8.7.48 with the context path `/zeebe`. One unauthenticated request of 4 KB used 24 seconds of CPU time.

The issue affects only components that run under a context path other than the root path. In the Helm chart, the `contextPath` values set this path, for example in the combined Ingress setup that serves all web applications under one domain. When a context path is set, the management port (`9600`) of the Orchestration Cluster (8.8 and later), Zeebe gateway, Operate, and Tasklist uses the same path and is affected too. The Helm chart default, the root path, isn't affected.

Optimize 8.7 and earlier runs on Jetty and isn't affected.

Camunda 8 SaaS is also affected, because these components run under a cluster-specific context path. Update clusters without automatic patch updates in Console.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

Your installation is affected if both of these conditions apply:

- You are using one of these component versions:
  - Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
  - Camunda Optimize ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
  - Camunda Zeebe, Operate, and Tasklist ≤ 8.7.48 or ≤ 8.6.45
- The component runs under a context path other than the root path.

The context path is set by these settings:

| Component                                  | Helm chart value                                                          | Application setting                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Orchestration Cluster (8.8 and later)      | `orchestration.contextPath`                                               | `server.servlet.context-path` property or `SERVER_SERVLET_CONTEXT_PATH` variable  |
| Zeebe, Operate, Tasklist (8.7 and earlier) | `zeebeGateway.contextPath`, `operate.contextPath`, `tasklist.contextPath` | `server.servlet.context-path` property or `SERVER_SERVLET_CONTEXT_PATH` variable  |
| Optimize (8.8 and later)                   | `optimize.contextPath`                                                    | `container.contextPath` configuration or `CAMUNDA_OPTIMIZE_CONTEXT_PATH` variable |

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50
- Camunda Optimize 8.10.14, 8.9.32, 8.8.50
- Camunda Zeebe, Operate, and Tasklist 8.7.49, 8.6.46

The fix will also be part of the next 8.11 alpha release.

These releases ship Apache Tomcat 10.1.63 or 11.0.30, which contain the fix.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- Serve the affected components under the root path, for example with host-based routing (a separate host name for each component) instead of path-based routing.
- Restrict network access to the affected components and their management port to trusted clients.

## Notice 114

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later), when HTTP/2 is enabled on the embedded server
- Camunda Optimize (8.8 and later), when HTTP/2 is enabled on the embedded server
- Camunda Zeebe, Operate, and Tasklist (8.7 and earlier), when HTTP/2 is enabled on the embedded server

### Impact

The embedded Apache Tomcat server is vulnerable to [CVE-2026-137918](https://www.cve.org/CVERecord?id=CVE-2026-137918), a memory leak in its HTTP/2 handling. When a client resets an HTTP/2 stream while the stream is queued for execution, Tomcat never removes it. A client that keeps opening and resetting streams can exhaust the heap memory and cause a denial of service. The attack happens at the protocol level, before any request reaches Camunda’s authentication, so it requires no Camunda account. The vulnerability doesn’t allow access to data or execution of code.

The default configuration of Camunda is not affected, because Camunda doesn’t enable HTTP/2 on its HTTP port. An installation is only affected if **all** of the following apply:

- HTTP/2 is explicitly enabled on the component:
  - Orchestration Cluster, Zeebe, Operate, or Tasklist: `server.http2.enabled: true`
  - Optimize: `container.http2Enabled: true` (or `CAMUNDA_OPTIMIZE_CONTAINER_HTTP2_ENABLED=true`)
- Tomcat terminates the HTTP/2 connections itself. If an ingress or load balancer terminates HTTP/2 and forwards HTTP/1.1, Tomcat never sees HTTP/2 frames and the vulnerable code path isn’t executed.
- Untrusted clients can reach the component’s HTTP port.

The gRPC API of the Zeebe gateway is not affected, because it does not use Tomcat. Optimize 8.7 and earlier is not affected, because it runs on Jetty. Camunda 8 SaaS is not affected: SaaS clusters do not enable HTTP/2 on the embedded server, and the SaaS ingress terminates HTTP/2 and forwards HTTP/1.1.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions with HTTP/2 enabled as described above:

- Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
- Camunda Optimize ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
- Camunda Zeebe, Operate, and Tasklist ≤ 8.7.48 or ≤ 8.6.45

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50
- Camunda Optimize 8.10.14, 8.9.32, 8.8.50
- Camunda Zeebe, Operate, and Tasklist 8.7.49, 8.6.46

The fix will also be part of the next 8.11 alpha release.

These releases ship Apache Tomcat 11.0.30 (8.9 and later) or 10.1.63 (8.8 and earlier), which contain the fix.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**:

- Disable HTTP/2: set `server.http2.enabled: false`, or `container.http2Enabled: false` for Optimize.
- Terminate HTTP/2 at an ingress or reverse proxy that forwards HTTP/1.1 to Camunda.
- Use network policies to restrict access to the HTTP port.

## Notice 113

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later), when HTTP/2 is enabled on the embedded server
- Camunda Zeebe, Operate, and Tasklist (8.7 and earlier), when HTTP/2 is enabled on the embedded server

### Impact

The embedded Apache Tomcat is vulnerable to two denial-of-service vulnerabilities in its HTTP/2 handling. Neither allows data access or code execution.

- [CVE-2026-133868](https://www.cve.org/CVERecord?id=CVE-2026-133868): when an HTTP/2 stream fails during asynchronous processing, Tomcat doesn't release the stream processor. A client can repeat this until memory runs out. The Zeebe REST API handles requests asynchronously, so it can be reached this way.
- [CVE-2026-135103](https://www.cve.org/CVERecord?id=CVE-2026-135103): Tomcat doesn't time out while it waits for the connection preface of a cleartext HTTP/2 (h2c) connection. An unauthenticated client can open connections and keep them idle until the server has no free connections left.

Both attacks need HTTP/2 enabled on the embedded server. The default configuration is not exploitable, because Camunda doesn't enable HTTP/2 on the embedded server. An installation is only affected if `server.http2.enabled` is set to `true`. CVE-2026-135103 applies when the embedded server runs without TLS, which is when HTTP/2 runs as h2c.

If HTTP/2 terminates at an ingress or load balancer that forwards HTTP/1.1 to Camunda, the embedded server never sees HTTP/2 and isn't affected. The gRPC API runs on a different server (Netty) and isn't affected.

Camunda 8 SaaS is not affected: the SaaS ingress terminates HTTP/2 and forwards HTTP/1.1 to the Zeebe REST gateway, so the embedded server never receives HTTP/2.

Camunda isn't aware of any exploitation of these vulnerabilities.

### How to determine if the installation is affected

Your installation is affected if both of these are true:

- You are using one of these component versions:
  - Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
  - Camunda Zeebe, Operate, and Tasklist ≤ 8.7.48 or ≤ 8.6.45
- You enabled HTTP/2 on the embedded server, with `server.http2.enabled: true` or the environment variable `SERVER_HTTP2_ENABLED=true`.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50
- Camunda Zeebe, Operate, and Tasklist 8.7.49, 8.6.46

The fix will also be part of the next 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- Don't enable HTTP/2 on the embedded server. Leave `server.http2.enabled` unset or `false`, and unset `SERVER_HTTP2_ENABLED`.
- Or terminate HTTP/2 at your ingress or load balancer, and forward HTTP/1.1 to Camunda.

## Notice 112

### Publication date

December 24, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Zeebe (REST API) (8.7 and earlier)

### Impact

The embedded Apache Tomcat is vulnerable to [CVE-2026-137115](https://www.cve.org/CVERecord?id=CVE-2026-137115), a memory and connection leak in `AsyncContext.dispatch()`. The leak is caused by incorrect processing of the request URL during an asynchronous dispatch. A remote client can make the component keep memory and connections that it never releases, until it runs out of resources (denial of service).

The Zeebe REST API handles requests asynchronously, so a default installation is affected. The attack doesn't require authentication or any special configuration. The vulnerability doesn't allow data access or code execution.

Camunda 8 SaaS is also affected. Update clusters without automatic patch updates in Console.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.13, ≤ 8.9.31, or ≤ 8.8.49
- Camunda Zeebe ≤ 8.7.48 or ≤ 8.6.45

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.14, 8.9.32, 8.8.50
- Camunda Zeebe 8.7.49, 8.6.46

The fix will also be part of the next 8.11 alpha release.

**Recommendation**: Update to the latest available patch version of your minor version.

## Notice 111

### Publication date

December 23, 2026

### Products affected

- Camunda 8 Self-Managed: Identity (Management Identity) 8.6, 8.7, 8.8, 8.9, and 8.10

### Impact

The embedded Apache Tomcat server of Identity is vulnerable to three denial-of-service flaws in its HTTP/2 implementation:

- [CVE-2026-137918](https://www.cve.org/CVERecord?id=CVE-2026-137918): A client opens HTTP/2 streams and resets them while they wait in the queue for a worker thread. Tomcat doesn't remove these streams from the queue. Memory use grows until the Java virtual machine runs out of memory.
- [CVE-2026-116830](https://www.cve.org/CVERecord?id=CVE-2026-116830): A client sends an HTTP/2 frame with a payload larger than the read buffer. Tomcat then reads in an endless loop and blocks the connection thread.
- [CVE-2026-135103](https://www.cve.org/CVERecord?id=CVE-2026-135103): A client sends an h2c upgrade request and then no connection preface. Tomcat keeps the connection open with no timeout. Many such connections use up the connection limit.

The vulnerabilities are in Apache Tomcat, not in Camunda code.

Identity enables HTTP/2 by default (`server.http2.enabled: true`). Spring Boot then also accepts cleartext HTTP/2 (h2c) on the plain HTTP port. An attacker who can reach the Identity port can make Identity unavailable. The attacker needs no Camunda account, and the installation doesn't need to be misconfigured.

A reverse proxy or Ingress that forwards only HTTP/1.1 and doesn't forward the h2c upgrade blocks the attack, but only for connections through it. Clients that reach the Identity port directly can still attack Identity. Examples are other workloads in the cluster, or external clients when the Identity service is of type `LoadBalancer` or `NodePort`.

Camunda isn't aware of any exploitation of these vulnerabilities.

### How to determine if the installation is affected

You are using one of these Identity versions, with HTTP/2 enabled (the default):

| Vulnerability   | Affected Identity versions                       |
| --------------- | ------------------------------------------------ |
| CVE-2026-137918 | ≤ 8.6.37, ≤ 8.7.32, ≤ 8.8.25, ≤ 8.9.17, ≤ 8.10.7 |
| CVE-2026-116830 | ≤ 8.6.37, ≤ 8.7.30, ≤ 8.8.22, ≤ 8.9.14, ≤ 8.10.4 |
| CVE-2026-135103 | ≤ 8.6.37, ≤ 8.7.32, ≤ 8.8.25, ≤ 8.9.17, ≤ 8.10.7 |

Each bound applies only to its own minor version. For example, Identity 8.7.33 isn't affected, although it is lower than 8.8.25.

Check the version of the Identity image that runs, not only the chart version. For example, run `kubectl get pod <identity-pod-name> -o jsonpath='{.spec.containers[*].image}'`. If the output shows a digest instead of a tag, find the tag of that digest in your image registry.

The installation isn't affected if you set `SERVER_HTTP2_ENABLED=false` (or `server.http2.enabled: false`) for Identity.

### Solution

Camunda has provided the following releases which contain the fix:

| Vulnerability   | Fixed Identity versions                |
| --------------- | -------------------------------------- |
| CVE-2026-137918 | 8.6.38, 8.7.33, 8.8.26, 8.9.18, 8.10.8 |
| CVE-2026-116830 | 8.6.38, 8.7.31, 8.8.23, 8.9.15, 8.10.5 |
| CVE-2026-135103 | 8.6.38, 8.7.33, 8.8.26, 8.9.18, 8.10.8 |

**Recommendation**: Update to the latest available patch version of your minor version.

For 8.6, no Helm chart release contains the fix. If you deploy 8.6 with the Helm chart, set `identity.image.tag` to `8.6.38` or a later 8.6 patch, and upgrade the Helm release.

A chart upgrade doesn't change a pinned Identity image. If you set `identity.image.tag`, set it to a fixed version. If you pin the image by digest with `identity.image.digest` or `global.image.digest`, the digest takes precedence over the tag. In that case, set `identity.image.digest` to the digest of the fixed image.

**Interim mitigation**: Use this measure only if you can't update right away, and only until you update.

- Set the environment variable `SERVER_HTTP2_ENABLED=false` on the Identity container. Then recreate the container, because a restart alone doesn't apply a changed environment. Identity then accepts only HTTP/1.1.
- In the Helm chart, add the variable to `identity.env`. Keep the entries that you already set there, because a new list replaces the existing list. Then run `helm upgrade` with the changed values.

## Notice 110

### Publication date

December 17, 2026

### Products affected

- Camunda 8 Self-Managed: Zeebe, Operate, and Tasklist 8.6, when run in the `camunda/zeebe` or `camunda/camunda` container image (the Operate and Tasklist applications are bundled in these images)

### Impact

The Java runtime in the affected container images is vulnerable to [CVE-2026-114940](https://www.cve.org/CVERecord?id=CVE-2026-114940), a flaw in the TLS implementation, the Java Secure Socket Extension (JSSE), of Oracle Java SE and OpenJDK (JDK-8393456). A TLS 1.2 client can complete a handshake with a server that sent no certificate, and then skips the checks of the server certificate and host name. The vulnerability is in the Java runtime, not in Camunda code.

An attacker must be able to control the network path between a Camunda component and a server it connects to over HTTPS, for example through Domain Name System (DNS) or Address Resolution Protocol (ARP) spoofing inside your cluster or virtual private cloud (VPC), or through a malicious egress proxy. The attacker needs no Camunda account, and the installation doesn't need to be misconfigured.

Camunda reproduced the attack on `camunda/zeebe:8.6.45`. When the Zeebe gateway uses Identity authentication, it fetches the signing keys of your identity provider over HTTPS. An attacker who answers that request gets their own key trusted, and the gateway then accepts a token that the attacker signed. With such a token, the attacker can call the gateway API as an authenticated client.

Cached signing keys don't prevent the attack. A server that offers only TLS 1.3 doesn't prevent it either, because the attack uses TLS 1.2.

Other outgoing HTTPS connections of the affected images use the same Java classes and can be exposed in the same way. Camunda tested these at the library level only, not end to end:

- Connections to an identity provider from Operate and Tasklist
- Connections from Operate and Tasklist to OpenSearch, except OpenSearch on AWS with IAM authentication
- Backups to Google Cloud Storage
- Incident notification webhooks

The gRPC and cluster traffic of Zeebe, the connections to Amazon S3, Azure storage, and Elasticsearch, and inbound TLS connections aren't affected. The standalone `camunda/operate` and `camunda/tasklist` 8.6 images, Optimize, and Identity aren't affected, and neither are Camunda 8.7 and later.

Camunda isn't aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Zeebe, Operate, and Tasklist ≤ 8.6.45, run in the `camunda/zeebe` or `camunda/camunda` container image

To check the Java runtime of a running installation, run `kubectl exec <pod-name> -c <container-name> -- java -version` (or `docker run --rm --entrypoint java camunda/zeebe:<tag> -version`). The installation is affected if the output shows a version older than `21.0.13.1`, and fixed if it shows `21.0.13.1+2` or later.

If you run a distribution archive instead of a container image, the Java runtime is the one you supply. It is affected if it doesn't include the fix for JDK-8393456, which is in OpenJDK 21.0.13.1 and later. Check the release notes of your Java vendor, for example the [Eclipse Temurin releases](https://adoptium.net/temurin/releases/) and the [Oracle Critical Security Patch Update Advisory of November 2026](https://www.oracle.com/security-alerts/cspunov2026.html), which lists CVE-2026-114940.

### Solution

Camunda has provided the following release which contains the fix:

- Camunda Zeebe, Operate, and Tasklist 8.6.46

The container images of this release ship Eclipse Temurin 21.0.13.1+2, which contains the fix.

If you run a distribution archive, update the Java runtime that you supply to OpenJDK 21.0.13.1 or later, or to the equivalent release of your Java vendor that lists JDK-8393456 as fixed.

**Recommendation**: Update to the latest available patch version of 8.6.

**Interim mitigation**: Use these measures only if you can't update right away, and only until you update.

- Restrict your network so that no untrusted party can control the path between Camunda components and the servers they connect to over HTTPS, such as your identity provider or OpenSearch.
- After you confirm that every TLS endpoint the component connects to supports TLS 1.3, add `-Djdk.tls.client.protocols=TLSv1.3` to the `JDK_JAVA_OPTIONS` environment variable of each Camunda container, and restart the container. This prevents the vulnerable TLS 1.2 handshake. Connections to endpoints that support only TLS 1.2 fail.
- Keep any value that is already set. If you applied the manual mitigation from [Notice 83](#notice-83-solution), `JDK_JAVA_OPTIONS` contains `-XX:-UseBASE64Intrinsics`, and replacing it removes that mitigation. In that case, set the combined value:

  ```
  JDK_JAVA_OPTIONS=-XX:-UseBASE64Intrinsics -Djdk.tls.client.protocols=TLSv1.3
  ```

- In the Helm chart, merge the variable into the `env` entries that you already set, as Notice 83 describes.

## Notice 109

### Publication date

December 16, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Zeebe (8.7 and earlier)

### Impact

The Zeebe gateway's gRPC API used a version of the Netty HTTP/2 codec that is vulnerable to [CVE-2026-142450](https://www.cve.org/CVERecord?id=CVE-2026-142450). A client can send many HTTP/2 SETTINGS frames that change the header table size while never sending a request. Netty buffered these updates without limit, so the gateway's memory use grew until it ran out of heap memory (denial of service).

The attack doesn't require authentication: it happens before any gRPC call is made, so Camunda's authentication and authorization checks don't apply. TLS doesn't prevent it unless clients must present a certificate (mTLS). The vulnerability doesn't allow data access or code execution.

The REST API, Operate, Tasklist, Optimize, and Identity are not affected.

This issue affects Camunda 8 Self-Managed installations where clients can open HTTP/2 connections to the gateway's gRPC port directly, or through a load balancer that forwards the connection without terminating HTTP/2 (for example, an L4 load balancer or TLS passthrough). Installations behind a reverse proxy or ingress that terminates HTTP/2 are not reachable from outside. Camunda 8 SaaS is not affected: the ingress in front of the gateway terminates HTTP/2, so client SETTINGS frames don't reach the gateway.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.5, ≤ 8.9.24, or ≤ 8.8.42
- Camunda Zeebe ≤ 8.7.47 or ≤ 8.6.44

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.6, 8.9.25, 8.8.43, 8.11.0-alpha1
- Camunda Zeebe 8.7.48, 8.6.45

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**:

- Expose the gateway's gRPC port only through a reverse proxy or ingress that terminates HTTP/2, or keep it reachable only from the clients that need it.
- Use network policies to restrict access to the gRPC port.
- Require client certificates (mTLS) on the gRPC API.

## Notice 108

### Publication date

December 16, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Zeebe, Operate, and Tasklist (8.7 and earlier)

### Impact

The Orchestration Cluster (or Zeebe, Operate, and Tasklist) uses Netty's DNS resolver to resolve the hostnames of cluster members. It used a version of the Netty DNS codec that is vulnerable to [CVE-2026-142440](https://www.cve.org/CVERecord?id=CVE-2026-142440). The codec didn't limit the number of records in a DNS response, and processing a response with a very large number of records took quadratic time and memory. A crafted DNS response could block the thread that handles cluster communication and exhaust memory (denial of service).

To exploit this, an attacker must be able to answer the DNS queries of the cluster: by controlling the DNS server it uses, or by spoofing DNS responses on the network path to it. It can't be triggered through Camunda's APIs. The vulnerability doesn't allow data access or code execution.

Optimize, Identity, and Connectors are not affected.

This issue affects Camunda 8 Self-Managed installations. Camunda 8 SaaS is not affected: clusters resolve the hostnames of cluster members through the Kubernetes DNS on Camunda's own nodes, which attackers can't control or reach.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.5, ≤ 8.9.24, or ≤ 8.8.42
- Camunda Zeebe, Operate, and Tasklist ≤ 8.7.47 or ≤ 8.6.44

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.6, 8.9.25, 8.8.43, 8.11.0-alpha1
- Camunda Zeebe, Operate, and Tasklist 8.7.48, 8.6.45

**Recommendation**: Update to the latest available patch version of your minor version.

**Interim mitigation**:

- Use a trusted DNS resolver that the cluster reaches over a trusted network, such as the Kubernetes cluster DNS.
- Use network policies to restrict which DNS servers the cluster can send queries to and receive responses from.

## Notice 107: SSRF via schema location hints {#notice-107}

### Publication date

December 3, 2026

### Products affected

- Camunda Orchestration Cluster (8.8 and later)
- Camunda Zeebe and Operate (8.7 and earlier)
- Camunda Optimize
- Camunda Connectors

### Impact

When Camunda parsed a BPMN or DMN model, it followed the schema location hints (`xsi:schemaLocation`) in the model and downloaded the schemas they pointed to. This allowed server-side request forgery (SSRF):

- A user who can deploy a model could make the Orchestration Cluster (or Zeebe) send HTTP GET requests to any address it can reach, including internal services. If an internal service answers without authentication, an attacker could read data from it this way.
- A user with access to Optimize could make Optimize send such requests. Optimize doesn't return anything from the responses.

The requests are plain GET requests without custom headers. The vulnerability doesn't allow code execution.

This issue affects Camunda 8 SaaS and Self-Managed.

Camunda found no sign of exploitation on Camunda 8 SaaS, in its logs or in the models deployed to its clusters. Camunda is not aware of any exploitation on Self-Managed.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.12, ≤ 8.9.30, ≤ 8.8.48, or 8.11.0-alpha1
- Camunda Zeebe and Operate ≤ 8.7.46 or ≤ 8.6.43
- Camunda Optimize ≤ 8.7.32 or ≤ 8.6.30. Optimize 8.8 and later has the same versions as the Orchestration Cluster.
- Camunda Connectors ≤ 8.10.10, ≤ 8.9.24, ≤ 8.8.31, ≤ 8.7.36, or ≤ 8.6.40

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster and Optimize 8.10.13, 8.9.31, 8.8.49, 8.11.0-alpha2
- Camunda Zeebe and Operate 8.7.47, 8.6.44
- Camunda Optimize 8.7.33, 8.6.31
- Camunda Connectors 8.10.11, 8.9.25, 8.8.32, 8.7.37, 8.6.41

With the fix, Camunda ignores schema location hints and validates models only against the schemas bundled with Camunda. By default, Camunda no longer downloads anything while it parses a model.

This is a breaking change. Camunda no longer uses the schemas that a model's schema location hints point to. A model that relied on such a schema, for example for default values of attributes it leaves out, can be rejected or behave differently after the update. If Camunda can't read such a model after the update, the partition that holds it fails. Restarting alone doesn't recover the partition, and Camunda 8.8 and later don't support downgrading to an earlier patch version.

Before you update, check deployed models whose `xsi:schemaLocation` hints point to a schema they rely on. Hints for the BPMN namespace, or to the official OMG schemas, are safe. To find models that would fail, deploy them to a test installation that runs the fixed version.

For each affected model, change it so that it no longer relies on the hinted schema, and deploy it as a new version. Migrate the running instances of the old version, or let them complete. Then delete the old version.

If you can't fix the models before you update, enable the setting that makes Camunda follow schema location hints before you update, for the Orchestration Cluster (or Zeebe) and for Optimize. This brings the vulnerability back for the whole installation. Disable it again once you've deleted the old versions.

If a partition fails or Optimize stops importing process definitions after the update, enable the setting for that component and restart it. The partition or Optimize then recovers. Then fix the models as described above, and disable the setting again.

The setting covers only BPMN. A DMN model that relied on a hinted schema doesn't stop a partition: Camunda rejects its deployment, and evaluating it raises an incident. Fix such a model and deploy it again.

The setting is `camunda.security.bpmn.follow-schema-location-hints` in 8.8 and later. For its name in 8.6 and 8.7, and for Optimize, see the [Zeebe broker configuration](https://unsupported.docs.camunda.io/8.7/docs/self-managed/zeebe-deployment/configuration/broker-config/#zeebebrokerexperimentalenginebpmn) and the [Optimize configuration](/self-managed/components/optimize/configuration/system-configuration-platform-8.md).

On Camunda 8 SaaS, contact Camunda Support to get the setting enabled for a cluster.

**Recommendation**: Update to the latest available patch version of your minor version.

On Camunda 8 SaaS, the fix is in generations 8.7+gen46, 8.8+gen49, 8.9+gen31, and 8.10+gen12. Clusters on 8.8 and later with automatic patch updates received it on December 3, 2026. Update your other clusters in Console.

**Interim mitigation**:

- Restrict who can deploy models and who can access Optimize.
- Use network policies or egress filtering to block the Orchestration Cluster, Zeebe, Operate, Optimize, and Connectors from reaching internal services they don't need.
- Require authentication on internal services, such as Elasticsearch and OpenSearch.

## Notice 106: SQL injection in PostgreSQL driver {#notice-106}

### Publication date

December 2, 2026

### Products affected

- Orchestration Cluster 8.9 and 8.10, when PostgreSQL is used as secondary storage (RDBMS)
- Management Identity Self-Managed 8.7 to 8.10, when PostgreSQL is used as the Identity database
- Hub Self-Managed 8.10 and Web Modeler Self-Managed 8.7 to 8.9, when PostgreSQL is used as the database (CVE-2026-134845 only)

### Impact

[CVE-2026-134842](https://www.cve.org/CVERecord?id=CVE-2026-134842) is a SQL injection vulnerability in the PostgreSQL JDBC Driver (`org.postgresql:postgresql` before 42.7.15). When the driver runs with the non-default setting `preferQueryMode=simple`, it inlines parameter values into the SQL text itself. If the PostgreSQL setting `standard_conforming_strings` is turned off during a session (for example, by a statement, trigger, or configuration reload), or if `allowEncodingChanges=true` is combined with the EUC_JP or SJIS client encoding, a parameter value containing a backslash and a quote can end the string literal early, and the rest of the value runs as SQL.

The default configuration is not exploitable. In the default `extended` query mode, parameters are sent separately from the SQL text and the flaw can't be triggered:

- The Orchestration Cluster doesn't set `preferQueryMode`, so the driver uses `extended`.
- Management Identity explicitly sets `preferQueryMode` to `extended` for its database connection.

An installation is only exposed if the query mode is changed to `simple`, for example in the JDBC URL or through datasource properties.

Installations that use Elasticsearch, OpenSearch, or another relational database are not affected. Optimize is not affected. Camunda 8 SaaS is not affected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You run one of the following Camunda products on a version earlier than the fixed versions listed in the solution:
  - Orchestration Cluster 8.9 or 8.10 with PostgreSQL or Amazon Aurora PostgreSQL as secondary storage
  - Management Identity 8.7 to 8.10 with PostgreSQL as its database
- The query mode is set to `simple`:
  - Orchestration Cluster: the JDBC URL in `camunda.data.secondary-storage.rdbms.url` sets `preferQueryMode=simple`.
  - Management Identity: `SPRING_DATASOURCE_URL` sets `preferQueryMode=simple`, or `SPRING_DATASOURCE_HIKARI_DATASOURCEPROPERTIES_PREFERQUERYMODE` is set to `simple`.

### Solution

Camunda has provided the following releases which contain the fix (driver version 42.7.15):

- Orchestration Cluster: 8.10.12, 8.9.31
- Management Identity: 8.10.6, 8.9.16, 8.8.24, 8.7.31

**Recommendation**: Upgrade to a release that contains the fix. If you can't upgrade yet, remove the `simple` query mode setting so the driver uses the default `extended` query mode.

### Hub and Web Modeler Self-Managed

Hub Self-Managed and Web Modeler Self-Managed are affected by a different vulnerability in the same driver, which is fixed in the same driver version.

#### Impact

[CVE-2026-134845](https://www.cve.org/CVERecord?id=CVE-2026-134845) is a TLS enforcement vulnerability in the PostgreSQL JDBC Driver (`org.postgresql:postgresql` before 42.7.15). When `sslmode` is not set, an `ssl` value other than `true`, `false`, or the empty value (for example `1`, `on`, `yes`, `require`, or `verify-full`) silently results in `sslmode=prefer`. The driver then continues without TLS if the server refuses it, and accepts any certificate. An attacker on the network path between Hub or Web Modeler and PostgreSQL can read and change the database traffic.

The default configuration is not exploitable:

- Hub and Web Modeler don't set `ssl` or `sslmode`.
- The documentation only shows `sslmode=require`, `sslmode=verify-full`, or `ssl=true`, which are not affected.

An installation is only exposed if `ssl` is set to one of these values without `sslmode`, for example in the JDBC URL or through datasource properties.

Installations that use another database are not affected. Camunda 8 SaaS is not affected.

#### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You run one of the following Camunda products on a version earlier than the fixed versions listed in the solution:
  - Hub Self-Managed 8.10 with PostgreSQL as its database
  - Web Modeler Self-Managed 8.7 to 8.9 with PostgreSQL as its database
- `ssl` is set to a value other than `true`, `false`, or the empty value, and `sslmode` is not set:
  - Hub and Web Modeler: `SPRING_DATASOURCE_URL` sets such an `ssl` value without `sslmode`, or `SPRING_DATASOURCE_HIKARI_DATASOURCEPROPERTIES_SSL` is set to such a value.

#### Solution

Camunda has provided the following releases which contain the fix (driver version 42.7.15):

- Hub Self-Managed: 8.10.9
- Web Modeler Self-Managed: 8.9.18, 8.8.29, 8.7.32

This is a breaking change: after the upgrade, a connection that sets `ssl` to a value other than `true`, `false`, or the empty value without `sslmode` fails at startup with the error `Invalid ssl value`. Set `sslmode` to the mode you want, or use `ssl=true`, before you upgrade.

**Recommendation**: Upgrade to a release that contains the fix. If you can't upgrade yet, set `sslmode` explicitly, for example `sslmode=verify-full`, or use `ssl=true`.

## Notice 105: Open credential validation route {#notice-105}

### Publication date

December 2, 2026

### Products affected

- Camunda Connectors

### Impact

Camunda Connectors 8.10 added [credential validation](/self-managed/components/connectors/connectors-configuration.md#enable-credential-validation): Camunda Hub calls `POST /configurations/validate` on the connector runtime to test a stored credential. To run the test, the runtime resolves the secrets the credential references and connects to the system named in it, for example a database server.

In affected versions, every connector runtime built on the Camunda Connectors Spring Boot starter registered this route, including the `camunda/connectors` image and custom runtimes. Only the `camunda/connectors-bundle` image protects the route. In the other runtimes, the route requires no authentication. An attacker who can send HTTP requests to the runtime can submit a credential that references a secret and names a server they control. The runtime then resolves the secret and sends it to that server.

The route is served on the same port as inbound webhooks. A runtime that receives webhooks from outside your network is therefore also reachable on this route.

An attacker must be able to send HTTP requests to a connector runtime that runs one of the following:

- the `camunda/connectors` image
- a custom runtime built on `spring-boot-starter-camunda-connectors`
- the `camunda/connectors-bundle` image with `CAMUNDA_CONNECTOR_CONFIGURATION_VALIDATION_UNSECURED=true`, which turns on credential validation without authentication

With the `camunda/connectors-bundle` image and its default configuration, the route is turned off and answers `404`.

The default Self-Managed deployments aren't affected. The Camunda Helm chart and the Docker Compose files deploy the `camunda/connectors-bundle` image, not the `camunda/connectors` image, and don't turn on credential validation without authentication.

Camunda 8 SaaS isn't affected: the route requires a Camunda Console login.

Camunda is not aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors 8.10.0 to 8.10.8
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

and you run one of the runtimes listed above. Camunda Connectors 8.9 and earlier don't have this route and aren't affected.

If you deploy Connectors with the Camunda Helm chart or the Docker Compose files, you aren't affected, unless you replaced the connectors image with the `camunda/connectors` image or a custom runtime, or set `CAMUNDA_CONNECTOR_CONFIGURATION_VALIDATION_UNSECURED=true`.

To check a running runtime, send `POST /configurations/validate` to it. A `404` response means the route isn't available.

### Solution

Camunda has released a fix: only the `camunda/connectors-bundle` image registers the route, behind its authentication. The `camunda/connectors` image and custom runtimes built on the starter no longer register it. A custom runtime that needs credential validation must import it explicitly and protect it itself.

The `camunda/connectors-bundle` image is unchanged. If you turned on credential validation without authentication (`CAMUNDA_CONNECTOR_CONFIGURATION_VALIDATION_UNSECURED=true`), the route stays open after the upgrade. Use this mode only if network controls ensure that nothing untrusted can reach the runtime. Otherwise, use [authenticated credential validation](/self-managed/components/connectors/connectors-configuration.md#enable-authenticated-credential-validation) with `CAMUNDA_CONNECTOR_AUTH_SELF_MANAGED_ISSUER` and `CAMUNDA_CONNECTOR_AUTH_SELF_MANAGED_AUDIENCE`.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.9 and later

The fix will also be part of the next 8.11 alpha release.

**Recommendation** for Self-Managed: Upgrade to one of the releases above.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade.

- `camunda/connectors-bundle` image: remove `CAMUNDA_CONNECTOR_CONFIGURATION_VALIDATION_UNSECURED=true`, or replace it with authenticated credential validation.
- `camunda/connectors` image and custom runtimes: affected versions have no setting that turns off the route. Block `/configurations/` in the ingress or reverse proxy in front of the runtime, and don't expose the runtime to untrusted networks.
- Review the secrets the connector runtime can resolve, and rotate those that may have been exposed.

## Notice 104: Code execution via FEEL in Connectors {#notice-104}

### Publication date

December 1, 2026

### Products affected

- Camunda Connectors

### Impact

The connector runtime evaluates some [FEEL](/components/modeler/feel/what-is-feel.md) expressions itself: the [result expression](/components/connectors/use-connectors/index.md#result-expression) and the [error expression](/components/connectors/use-connectors/index.md#error-expression) of outbound connectors, and the [activation condition](/components/connectors/use-connectors/index.md#activation-condition) and the [correlation](/components/connectors/use-connectors/index.md#correlation) expressions of inbound connectors. In affected versions, the runtime passed values that aren't JSON, such as binary data, into these expressions as Java objects. FEEL can access the properties and methods of such objects. An attacker can write an expression that goes from such a value to the class loader of the runtime and runs arbitrary code in the connector runtime.

Binary values come, for example, from Amazon DynamoDB binary attributes, RabbitMQ message headers, Kafka messages with Avro `bytes` fields, and binary columns read by the SQL Database connector.

Code that runs in the connector runtime has the permissions of the runtime. It can read, for example, the runtime's environment variables, connector secrets, and files, and the credentials the runtime uses to connect to the Camunda cluster. On Self-Managed, this can include Kubernetes service account tokens and the tokens of a cloud identity the runtime runs with.

An attacker must be able to do both of the following:

- Deploy a process with a connector whose result expression, error expression, activation condition, or correlation expression they write.
- Make that connector receive binary data, for example from a data source they can write to.

Camunda is not aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.10.10, ≤ 8.9.24, ≤ 8.8.31, ≤ 8.7.36, or ≤ 8.6.40
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

Earlier versions, which are no longer supported, are also affected.

### Solution

Camunda has released a fix: the connector runtime now passes only JSON values to the FEEL expressions it evaluates: strings, numbers, booleans, `null`, lists, maps, and documents. Binary data becomes its Base64 string, which is the value it already has once it's stored as a process variable. Any other Java object becomes `null`. FEEL expressions can no longer access the properties or methods of Java objects.

This is a behavior change: an expression that reads binary data from a connector response or an inbound event now gets a Base64 string instead of an object. Expressions that work on JSON values give the same result as before.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.11, 8.9.25, 8.8.32, 8.7.37, 8.6.41

The fix will also be part of the next 8.11 alpha release.

On Camunda 8 SaaS, Camunda deployed the fix to all running clusters with a hot patch of the connector runtime, completed on November 27, 2026, 23:14 UTC. You don't need to do anything to get the fix on Camunda 8 SaaS.

**Recommendation** for Self-Managed: Upgrade to one of the releases above. This is the only complete fix.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade. They reduce the risk but don't remove the vulnerability.

- Only allow trusted users to deploy processes.
- Review the result expressions, error expressions, activation conditions, and correlation expressions of your deployed processes, in particular on connectors that receive binary data.
- Run the connector runtime with as few permissions as it needs: don't give it credentials, files, or a cloud identity that it doesn't use, and restrict its outbound network traffic.

## Notice 103: File read in MSSQL connector {#notice-103}

### Publication date

December 1, 2026

### Products affected

- Camunda Connectors

### Impact

The [SQL Database connector](/components/connectors/out-of-the-box-connectors/sql.md) uses the Microsoft JDBC Driver for SQL Server to connect to Microsoft SQL Server databases. The connection URL and the driver properties of the connector are passed to this driver. In affected versions, the connector didn't restrict driver options that act on the connector runtime itself:

- With Always Encrypted and secure enclaves turned on, the driver fetches an attestation URL. This URL can point to a local file. A database server can make the driver read that file, and the file content then appears in the error message of the connector job.
- Some authentication modes use the identity of the connector runtime instead of the credentials in the connection, for example managed identity, default, and integrated authentication. The driver then sends a token of the runtime's identity to the database server.
- Other options make the driver read local files, such as key stores, trust stores, and certificates, or load classes by name.

An attacker can point the connector at a database server they control and use these options. On Self-Managed, this can expose files that the connector runtime can read, for example Kubernetes service account tokens, keys, and configuration files, and tokens of the runtime's Azure identity if it has one.

An attacker must be able to do one of the following:

- Deploy a process that uses the SQL Database connector.
- Control the connection details of a SQL Database connector through a process variable.
- On Camunda Connectors 8.10 and later: validate a SQL Database credential in Camunda Hub, if [credential validation](/self-managed/components/connectors/connectors-configuration.md#enable-credential-validation) is turned on. The validation opens a connection to the database server in the credential.

This vulnerability is a variant of [notice 97](#notice-97), through another database driver. The fix for notice 97 doesn't cover it.

Camunda is not aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.10.10, ≤ 8.9.24, ≤ 8.8.31, ≤ 8.7.36, or ≤ 8.6.40
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

Earlier versions, which are no longer supported, are also affected.

### Solution

Camunda has released a fix: the SQL Database connector now checks SQL Server driver options before it connects, whatever the connection URL or driver properties say. This also applies to credential validation. The connector rejects these options unless they keep their default value:

- Always Encrypted and enclave attestation: `columnEncryptionSetting`, `enclaveAttestationUrl`, `enclaveAttestationProtocol`, and all `keyStore*` and `keyVaultProvider*` options
- the runtime's own identity: `integratedSecurity`, `authenticationScheme`, `useDefaultGSSCredential`, `jaasConfigurationName`, `useDefaultJaasConfig`, and `msiClientId`
- class names: `socketFactoryClass`, `socketFactoryConstructorArg`, `trustManagerClass`, `trustManagerConstructorArg`, and `accessTokenCallbackClass`
- local files: `trustStore`, `serverCertificate`, `clientCertificate`, and `clientKey`

The `authentication` option only accepts `NotSpecified`, `SqlPassword`, `ActiveDirectoryPassword`, and `ActiveDirectoryServicePrincipal`, which use the credentials in the connection.

This is a breaking change: a SQL Server connection that uses one of these options fails with an error that names the option. This includes connections that use Always Encrypted, and managed identity, default, integrated, interactive, or service principal certificate authentication.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.11, 8.9.25, 8.8.32, 8.7.37, 8.6.41

The fix will also be part of the next 8.11 alpha release.

On Camunda 8 SaaS, Camunda deployed the fix to all running clusters with a hot patch of the connector runtime, completed on November 27, 2026, 23:14 UTC. You don't need to do anything to get the fix on Camunda 8 SaaS. However, the breaking change described above also applies there: processes that use an option the fix now rejects fail and must be changed.

**Recommendation** for Self-Managed: Upgrade to one of the releases above. This is the only complete fix.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade. They reduce the risk but don't remove the vulnerability.

- Only allow trusted users to deploy processes, and don't map untrusted input into the connection details of the SQL Database connector.
- If you don't use the SQL Database connector, turn it off:
  - Camunda Connectors 8.8 and later: set `CONNECTOR_OUTBOUND_DISABLED=io.camunda:connector-jdbc:1`.
  - Camunda Connectors 8.6 and 8.7: set `CONNECTOR_SQL_DATABASE_CONNECTOR_TYPE` to an unused job type. Jobs of the SQL Database connector are then no longer processed.
- On Camunda Connectors 8.10 and later, turning off the connector doesn't turn off credential validation. If you turned credential validation on, turn it off until you upgrade, as described in [notice 97](#notice-97).
- Restrict outbound network traffic from the connector runtime to the database servers it needs.
- If the connector runtime runs with an Azure managed identity or workload identity, limit the permissions of that identity to what the runtime needs.

## Notice 102: File read via GCP credentials in IDP {#notice-102}

### Publication date

December 1, 2026

### Products affected

- Camunda Connectors

### Impact

The [IDP connectors](/components/hub/workspace/modeler/idp/idp-configuration.md) can use the GCP provider with **Service account** authentication. With this authentication type, the connector takes the content of a Google service account key file. In affected versions, the connector accepted other Google credential types in this field, such as external account credentials. An external account credential tells the connector runtime where to read a token and where to send it. An attacker can use this to make the runtime read a local file or an internal URL, for example a cloud metadata endpoint, and send the result to a server the attacker controls.

On Self-Managed, this can expose any file that the connector runtime can read, and credentials of the runtime's cloud identity. Examples include connector secrets, client credentials, and Kubernetes service account tokens.

An attacker must be able to do one of the following:

- Deploy a process that uses an IDP connector.
- Control the service account credential of an IDP connector through a process variable.

No evidence of exploitation was found.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.10.9, ≤ 8.9.23, ≤ 8.8.30, or ≤ 8.7.35
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

Camunda Connectors 8.6 doesn't include the IDP connector and isn't affected.

### Solution

Camunda has released a fix: the IDP connector now accepts only Google credentials of type `service_account` for service account authentication. The other GCP connectors already did this. This is a breaking change: a process that passes any other credential type, for example `external_account`, `authorized_user`, or `impersonated_service_account`, fails after the upgrade. Use a service account key, or the bearer token or refresh token authentication type.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.10, 8.9.24, 8.8.31, 8.7.36

The fix will also be part of the next 8.11 alpha release.

On Camunda 8 SaaS, Camunda deployed the fix to all running clusters with a forced update rollout, completed on November 26, 2026, 22:53 UTC. Suspended clusters get the fix when they are resumed. Suspended clusters on Camunda 8.10.0-alpha4 or an earlier alpha can't be resumed and so can't run an affected version. You don't need to do anything to get the fix on Camunda 8 SaaS. However, the breaking change described above also applies there: processes that use a credential type the fix now rejects fail and must be changed.

**Recommendation** for Self-Managed: Upgrade to one of the releases above. This is the only complete fix.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade. They reduce the risk but don't remove the vulnerability.

- Only allow trusted users to deploy processes, and don't map untrusted input into the IDP connector's authentication fields.
- If you don't use the IDP connectors, turn them off:
  - Camunda Connectors 8.9 and later: set `CONNECTOR_OUTBOUND_DISABLED=io.camunda:idp-extraction-connector-template:1,io.camunda:idp-classification-connector-template:1,io.camunda:idp-structured-connector-template:1,io.camunda:idp-unstructured-connector-template:1`.
  - Camunda Connectors 8.8: set `CONNECTOR_OUTBOUND_DISABLED=io.camunda:idp-extraction-connector-template:1`.
  - Camunda Connectors 8.7: set `CONNECTOR_IDP_EXTRACTION_OUTBOUND_CONNECTOR_TYPE` to an unused job type. Jobs of the IDP connector are then no longer processed.
- Restrict outbound network traffic from the connector runtime to the hosts it needs, and block access to cloud metadata endpoints.

## Notice 101: File read via Kafka properties {#notice-101}

### Publication date

December 1, 2026

### Products affected

- Camunda Connectors

### Impact

The Kafka [outbound](/components/connectors/out-of-the-box-connectors/kafka-outbound.md) and [inbound](/components/connectors/out-of-the-box-connectors/kafka-inbound.md) connectors pass **Additional properties** to the Kafka client. In affected versions, the connector didn't check these properties. An attacker can set a property that turns on a Kafka config provider. The Kafka client then reads a file or an environment variable of the connector runtime and puts its value into the connection settings it sends to the Kafka broker or the schema registry. Other properties could make the client load arbitrary classes from the runtime's classpath. Both the Kafka producer (outbound) and the Kafka consumer (inbound) connector are affected.

On Self-Managed, this can expose any file that the connector runtime can read, and its environment variables. Examples include connector secrets, client credentials, and Kubernetes service account tokens.

An attacker must be able to do one of the following:

- Deploy a process that uses a Kafka connector.
- Control the additional properties of a Kafka connector through a process variable.

The attacker also needs a Kafka broker or schema registry that they control and that the connector runtime can reach.

No evidence of exploitation was found.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.10.9, ≤ 8.9.23, ≤ 8.8.30, ≤ 8.7.35, or ≤ 8.6.39
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

Earlier versions, which are no longer supported, are also affected.

### Solution

Camunda has released a fix: the Kafka connectors now check additional properties before passing them to the Kafka client. The connectors reject these properties:

- config providers
- `sasl.jaas.config` with a login module other than PLAIN or SCRAM, for example OAUTHBEARER (OAuth/OIDC) or GSSAPI (Kerberos), and all `sasl.oauthbearer.*` and `sasl.kerberos.*` properties
- properties that name a class, unless the class is one of the standard serializers, partitioners, assignors, or subject name strategies. Examples are interceptors, metric reporters, custom serializers, partitioners, callback handlers, and `ssl.engine.factory.class`
- `default.list.key.serde.inner`, `default.list.value.serde.inner`, `default.list.key.serde.type`, and `default.list.value.serde.type`, unless they name a standard class
- `specific.avro.reader` and `schema.reflection`, unless set to `false`
- schema registry rule executors and actions, and bearer token sources that load a class or fetch from a configurable URL

The same checks apply to schema registry client settings with the `schema.registry.` prefix. SASL PLAIN and SCRAM, `ssl.*` settings (including mTLS) except `ssl.engine.factory.class`, schema registry Basic authentication and bearer tokens, and all tuning properties keep working.

This is a breaking change: a process that uses one of the rejected properties fails with the error `Kafka additional property '<key>' is not allowed, or its value is not allowed for this property`. Note that `specific.avro.reader=true` is a common setting: Kafka consumer connectors that use it stop working after the upgrade.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.10, 8.9.24, 8.8.31, 8.7.36, 8.6.40

The fix will also be part of the next 8.11 alpha release.

On Camunda 8 SaaS, Camunda deployed the fix to all running clusters with a forced update rollout, completed on November 26, 2026, 22:53 UTC. Suspended clusters get the fix when they are resumed. Suspended clusters on Camunda 8.10.0-alpha4 or an earlier alpha can't be resumed and so can't run an affected version. You don't need to do anything to get the fix on Camunda 8 SaaS. However, the breaking change described above also applies there: processes that use a property the fix now rejects fail and must be changed.

**Recommendation** for Self-Managed: Upgrade to one of the releases above. This is the only complete fix.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade. They reduce the risk but don't remove the vulnerability.

- Start the connector runtime with the JVM system property `-Dorg.apache.kafka.automatic.config.providers=none`, for example through `JAVA_TOOL_OPTIONS`. The Kafka client then refuses all config providers. This blocks the config provider path, but not the loading of classes through other properties. Don't set it if other code in the same runtime uses Kafka config providers.
- On Camunda Connectors 8.6.13 to 8.6.39 and 8.7.3 to 8.7.35, also set `-Dorg.apache.kafka.sasl.oauthbearer.allowed.urls=https://localhost/none`. Without it, an OAuth login configured through additional properties can still read a local file through a `file:` URL. Earlier 8.6 and 8.7 patch releases don't support this setting. Upgrade those first. Camunda Connectors 8.8 and later block these URLs by default.
- Only allow trusted users to deploy processes, and don't map untrusted input into the additional properties of a Kafka connector.
- If you don't use the Kafka connectors, turn them off:
  - Camunda Connectors 8.8 and later: set `CONNECTOR_OUTBOUND_DISABLED=io.camunda:connector-kafka:1` and `CONNECTOR_INBOUND_DISABLED=io.camunda:connector-kafka-inbound:1`.
  - Camunda Connectors 8.6 and 8.7: set `CONNECTOR_KAFKA_PRODUCER_TYPE` and `CONNECTOR_KAFKA_CONSUMER_TYPE` to unused types.
- Restrict outbound network traffic from the connector runtime to the Kafka brokers and schema registries it needs.

## Notice 100: File read in MariaDB connector {#notice-100}

### Publication date

December 1, 2026

### Products affected

- Camunda Connectors

### Impact

The [SQL Database connector](/components/connectors/out-of-the-box-connectors/sql.md) uses MariaDB Connector/J to connect to MariaDB and MySQL databases. This driver allows `LOAD DATA LOCAL INFILE` by default. With this statement, the database server can ask the client to upload a local file. In affected versions, the connector didn't turn this off. An attacker can point the connector at a database server they control and make the connector runtime upload any file it can read. The connector also accepted driver credential plugins that send an environment variable or system property of the runtime as the login, and connection details that add further driver options to the connection URL.

On Self-Managed, this can expose any file that the connector runtime can read. Examples include connector secrets, client credentials, and Kubernetes service account tokens.

An attacker must be able to do one of the following:

- Deploy a process that uses the SQL Database connector.
- Control the connection details of a SQL Database connector through a process variable.
- On Camunda Connectors 8.10 and later: validate a SQL Database credential in Camunda Hub, if [credential validation](/self-managed/components/connectors/connectors-configuration.md#enable-credential-validation) is turned on. The validation opens a connection to the database server in the credential.

This vulnerability was exploited on Camunda 8 SaaS.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.10.9, ≤ 8.9.23, ≤ 8.8.30, ≤ 8.7.35, or ≤ 8.6.39
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

### Solution

Camunda has released a fix: the SQL Database connector now opens MariaDB and MySQL connections with local file upload turned off, whatever the connection URL or driver properties say. This also applies to credential validation. The `ENV` and `PROPERTY` credential types are rejected, and the host, port, and database name of the connection are validated. This is a breaking change: the following configurations now fail with an error:

- `allowLocalInfile` turned on through the connection URL or the driver properties
- `credentialType=ENV` or `credentialType=PROPERTY`
- a host that isn't a host name or IP address, a port that isn't a number, or a database name that contains `?`, `&`, `;`, `#`, `{`, `}`, or control characters

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.10, 8.9.24, 8.8.31, 8.7.36, 8.6.40

The fix will also be part of the next 8.11 alpha release.

On Camunda 8 SaaS, Camunda deployed the fix to all running clusters with a forced update rollout, completed on November 26, 2026, 15:53 UTC. Suspended clusters get the fix when they are resumed. Suspended clusters on Camunda 8.10.0-alpha4 or an earlier alpha can't be resumed and so can't run an affected version. You don't need to do anything to get the fix on Camunda 8 SaaS. However, the breaking change described above also applies there: processes that use a configuration the fix now rejects fail and must be changed.

**Recommendation** for Self-Managed: Upgrade to one of the releases above. This is the only complete fix.

**Interim mitigation**: Use these measures only if you can't upgrade right away, and only until you upgrade. They reduce the risk but don't remove the vulnerability.

- Only allow trusted users to deploy processes, and don't map untrusted input into the connection details of the SQL Database connector.
- If you don't use the SQL Database connector, turn it off:
  - Camunda Connectors 8.8 and later: set `CONNECTOR_OUTBOUND_DISABLED=io.camunda:connector-jdbc:1`.
  - Camunda Connectors 8.6 and 8.7: set `CONNECTOR_SQL_DATABASE_CONNECTOR_TYPE` to an unused job type. Jobs of the SQL Database connector are then no longer processed.
- On Camunda Connectors 8.10 and later, turning off the connector doesn't turn off credential validation. If you turned [credential validation](/self-managed/components/connectors/connectors-configuration.md#enable-credential-validation) on, turn it off until you upgrade: leave `camunda.connector.configuration.validation.unsecured` unset or `false`, and remove `camunda.connector.auth.self-managed.issuer` and `camunda.connector.auth.self-managed.audience`. The endpoint then answers `404`. If you also use these two properties to secure the management API, restrict network access to the `/configurations` endpoint to Camunda Hub instead.
- Restrict outbound network traffic from the connector runtime to the database servers it needs.

## Notice 99: Unprotected Orchestration Cluster REST API {#notice-99}

### Publication date

December 1, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)

### Impact

In certain Self-Managed configurations, the Orchestration Cluster REST API did not enforce authentication or authorization, even when the configuration specified a protected API (`camunda.security.authentication.unprotected-api: false`). The REST API accepted requests without credentials. The gRPC API is not affected.

Camunda 8 SaaS is not affected.

### How to determine if the installation is affected

You are using:

- Camunda Orchestration Cluster 8.8.0 to 8.8.48, 8.9.0 to 8.9.30, or 8.10.0 to 8.10.12, on Self-Managed

and the following conditions apply:

- The REST API is enabled (the default), and the API is configured as protected (`camunda.security.authentication.unprotected-api: false`, the default).
- Spring profiles are set explicitly (`SPRING_PROFILES_ACTIVE` or `spring.profiles.active`), the list does not include `consolidated-auth`, and `camunda.security.authentication.method` is set.

Helm deployments are not affected.

To check a node, send a request without credentials to its REST port (`8080` by default):

```shell
curl -i http://<host>:8080/v2/topology
```

A `401 Unauthorized` response means the node is not affected. A `200 OK` response means the node is affected, unless you intentionally run with `unprotected-api: true`.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.13, 8.9.31, 8.8.49

**Interim mitigation**:

- Add `consolidated-auth` to the explicit profile list on each affected node, for example `SPRING_PROFILES_ACTIVE=broker,operate,tasklist,admin,consolidated-auth`, or remove the explicit profile setting so the default profiles apply.
- If this isn't possible, restrict network access to the REST port to trusted clients.

After applying a mitigation, repeat the check above and confirm the response is `401 Unauthorized`.

## Notice 98: Heap dump exposure in Actuator {#notice-98}

### Publication date

November 30, 2026

### Products affected

- Camunda 8 Self-Managed: Zeebe, Operate, Tasklist, Identity, and Optimize 8.6, 8.7, and 8.8

### Impact

[CVE-2026-59409](https://www.cve.org/CVERecord?id=CVE-2026-59409) is an information exposure vulnerability in Spring Boot Actuator. When the `heapdump` endpoint is called on a HotSpot JVM, Spring Boot writes the heap dump to an `.hprof` file in the shared temporary directory (usually `/tmp`). Other local users on the host can read this file while it exists. A heap dump can contain credentials, session tokens, keys, and other sensitive values.

Exploitation requires both of the following:

- The `heapdump` actuator endpoint is reachable and is called.
- An attacker has a low-privilege account on the same host and can read the temporary directory.

The default configuration of all Camunda applications is not exploitable. The `heapdump` endpoint is turned off: default properties set `management.endpoints.access.default=none`, and only an allowlist of endpoints is enabled (`health`, `prometheus`, `loggers`, `configprops`, `info`, and Camunda-specific endpoints). `heapdump` isn't on this list. The web-exposed endpoints of Optimize are `metrics`, `health`, `info`, `prometheus`, and `backups`, and Identity exposes only `health` and `prometheus`, so `heapdump` isn't reachable on either component.

### How to determine if the installation is affected

You are using Zeebe, Operate, Tasklist, Identity, or Optimize 8.6, 8.7, or 8.8, which include an affected Spring Boot version (3.5.x), and both of the following are true:

- You explicitly enabled the `heapdump` actuator endpoint and it is reachable.
- Untrusted local users have access to the host and can read the temporary directory where the heap dump is written.

Camunda 8.9 and 8.10 use Spring Boot 4.0.x and 4.1.x respectively, and are not affected.

### Solution

Camunda isn't publishing a dedicated patch release for this vulnerability, because the default configuration isn't exploitable. Camunda updates the affected Spring Boot version through its regular dependency updates.

**Recommendation**: If you enabled the `heapdump` endpoint, disable it or restrict access to it. Make sure that untrusted local users can't read the temporary directory of the host or container. Upgrade to a Camunda release that includes the updated Spring Boot version when it is available.

## Notice 97: SSRF via external documents {#notice-97}

### Publication date

November 30, 2026

### Products affected

- Camunda Connectors

### Impact

A connector input can reference an [external document](/components/document-handling/send-document-to-external-system.md#external-documents) by URL. The connector runtime downloads the document when it binds the connector's input. In affected versions, the runtime downloaded the document from any URL, including URLs that point to the runtime itself or to hosts in its internal network. The runtime treats such a reference as an external document wherever it appears in the input, including when it comes from a process variable instead of the process model.

Under the following conditions, an attacker may be able to make the connector runtime send requests to hosts that only the runtime can reach, and read the responses:

- Untrusted input reaches a process variable, for example through an inbound connector such as a webhook, a message payload, or the response of another connector. With an inbound webhook that doesn't require authentication, no credentials are needed.
- That process variable is passed into a connector field, for example an HTTP request body or an email body.
- The connector runtime can reach internal hosts, for example other services in its Kubernetes cluster or a cloud instance metadata endpoint.

The runtime sends an HTTP `GET` request without custom headers, and returns the response body as the value of the connector field. If the connector's destination is one the attacker controls or can observe, the attacker can read the response. Instance credentials from a cloud metadata endpoint are only exposed where that endpoint accepts such requests, for example AWS with IMDSv1 enabled.

This issue only affects Self-Managed installations. On Camunda 8 SaaS, the connector runtime sends these requests through an egress proxy that denies loopback, link-local, and private addresses, so Camunda 8 SaaS is not affected.

### How to determine if the installation is affected

Your Self-Managed installation is affected if you use one of these component versions:

- Camunda Connectors ≤ 8.10.8, ≤ 8.9.22, or ≤ 8.8.29
- Camunda Connectors 8.11.0-alpha1 and 8.11.0-alpha2

and your processes match the conditions above. Camunda Connectors 8.7 and earlier don't support external documents and aren't affected.

### Solution

Camunda has released a host check for external documents. Before it downloads an external document, the connector runtime resolves the host of the URL and checks every address it resolves to. The runtime only downloads `http` and `https` URLs whose host resolves to public addresses. It refuses loopback, link-local, private, and other reserved or special-use addresses, and doesn't follow redirects. The check is enabled by default.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.9, 8.9.23, 8.8.30

The fix will also be part of the next 8.11 alpha release.

After the upgrade, connectors fail with the error `The external document URL is not allowed` when they reference an external document on a host in your internal network. This also happens if the connector runtime can't resolve external host names itself, for example because all outbound traffic goes through a forward proxy. If you need to download external documents from such hosts, you can [disable the check](/self-managed/components/connectors/connectors-configuration.md#external-document-host-validation). With the check disabled, restrict the outbound traffic of the connector runtime as described under interim mitigation.

**Known limitation**: The check doesn't yet deny some deprecated IPv6 address forms that embed an IPv4 address. Requests to these addresses only reach an IPv4 host if the network of the connector runtime translates them to IPv4, which standard Kubernetes networks don't do. Restricting outbound traffic as described below also covers these addresses.

**Interim mitigation**:

- Restrict the outbound traffic of the connector runtime, for example with a Kubernetes network policy or an egress proxy that denies loopback, link-local, and private addresses.
- Require authentication on inbound webhooks, for example HMAC or an authorization header.
- Before untrusted data reaches a connector field, reject or remove values that contain the `camunda.document.type` key.

## Notice 96: Revoked API credentials stay valid {#notice-96}

### Publication date

November 29, 2026

### Products affected

- Camunda 8 SaaS: API client credentials managed in Camunda Hub

### Impact

On Camunda 8 SaaS, an API client credential that was revoked in Camunda Hub could keep working for some time. You revoke a credential by deleting the API client or rotating its secret. Hub showed the credential as revoked, but the old credential could keep issuing new access tokens for the Camunda API for up to about 24 hours. Each token issued during that time was valid for 24 hours.

An unauthorized party could therefore keep access to a Camunda environment after the revocation, for up to 48 hours in the worst case.

An attacker could only use this vulnerability if they already held the API client credentials (client ID and secret) from before the deletion or rotation, for example a leaked secret. Access to Camunda Hub was not needed.

This issue only affects Camunda 8 SaaS. Self-Managed installations are not affected.

### How to determine if the installation is affected

All Camunda 8 SaaS clusters were affected before the fix was deployed on November 26, 2026, 14:29 UTC. Check whether you deleted an API client or rotated its secret because of a suspected leak before that time, including actions more than 24 hours before deployment.

### Solution

Camunda found this vulnerability in internal security testing on November 25, 2026, and deployed the fix to all Camunda 8 SaaS environments on November 26, 2026, 14:29 UTC.

After the fix, a deleted or rotated API client credential stops issuing new tokens within about 10 minutes. Tokens that the credential already issued remain valid until they expire, at most 24 hours.

No action is required to apply the fix on Camunda 8 SaaS.

**Recommendation**: Review API credentials that you deleted or rotated because of a suspected leak within the 24 hours before the fix deployment time (November 26, 2026, 14:29 UTC). Treat those credentials as possibly still active, and review activity on your Camunda clusters from that point on. For credentials deleted or rotated earlier, review activity for the 48 hours after that action. If you find activity you don't recognize, contact Camunda support.

## Notice 95: Unauthenticated code execution in RPA worker {#notice-95}

### Publication date

November 27, 2026

### Products affected

- Camunda RPA worker

### Impact

The RPA worker accepts script evaluation requests without authenticating the caller when its local sandbox is enabled, which is the default in the reported version. A caller who can reach the HTTP API can submit a Robot Framework script and execute code with the worker's operating system permissions.

Scripts inherit the worker's environment, which can include Camunda client credentials and other secrets. The sandbox is a local testing feature, not an isolation boundary.

Container deployments are particularly exposed when the worker port is published on all host interfaces. The default HTTP port is `36227`.

### How to determine if the installation is affected

RPA worker 1.3.2 is confirmed to be affected. The complete affected version range is pending confirmation.

The script execution issue applies when local evaluation is enabled (`camunda.rpa.sandbox.enabled=true`) and an untrusted caller can reach the worker API. Camunda client credentials authenticate outbound cluster requests; they do not protect incoming worker API requests.

### Solution

Upgrade to [RPA worker 1.3.3](https://github.com/camunda/rpa-worker/releases/tag/1.3.3) or later. Upgrading is required to remediate this vulnerability; the configuration measures below are alternatives to reduce exposure if you can't upgrade immediately.

The patched worker requires a separately configured bearer token for script evaluation and other privileged worker APIs. It also disables local evaluation by default in container images. A Desktop Modeler release supporting worker API tokens is pending. Once that release is available, generate a worker API token and enter it in Desktop Modeler to resume local testing. Older Desktop Modeler versions can still edit scripts but cannot test them against the patched worker.

If you can't upgrade immediately:

- Disable local evaluation in production with `camunda.rpa.sandbox.enabled=false`.
- Restrict the worker API to trusted local clients using loopback binding and network access controls. Leave container ports unpublished unless required; for local access, use `-p 127.0.0.1:36227:36227` instead of `-p 36227:36227`.
- Run only trusted scripts under a dedicated operating system account with the minimum permissions required. Keep development workers separate from production credentials and data.

Disabling evaluation does not protect the BPMN-error callback described in Notice 93.

### Credits {#notice-95-credits}

Camunda thanks [Aspandiyar Kurman](https://aspandos.com) for responsibly disclosing this vulnerability.

## Notice 94: DNS rebinding in RPA worker {#notice-94}

### Publication date

November 27, 2026

### Products affected

- Camunda RPA worker

### Impact

The RPA worker does not validate the Host header or authenticate script evaluation requests in affected versions. Binding the API to loopback does not, by itself, prevent an attacker-controlled website from attempting to access it through DNS rebinding.

If a browser permits the rebinding request, a malicious page could submit scripts to a worker with local evaluation enabled and read the results. Those scripts run with the worker's permissions and can access its environment. Exploitation depends on the user visiting the malicious page while the worker is running and on the browser's local-network protections.

The absence of permissive CORS headers does not establish protection against DNS rebinding.

### How to determine if the installation is affected

RPA worker 1.3.2 is confirmed to accept an untrusted Host header. The complete affected version range is pending confirmation.

A local worker with evaluation enabled may be exposed even when its listener is bound to loopback. Browser-specific protections can limit exploitation but do not correct the worker's missing checks.

### Solution

Upgrade to [RPA worker 1.3.3](https://github.com/camunda/rpa-worker/releases/tag/1.3.3) or later. Upgrading is required to remediate this vulnerability.

The patched worker validates exact Host authorities, including ports, and requires authentication for privileged API requests. Additional authorities for intentional remote deployments must be explicitly configured. Host validation complements authentication and network restrictions; it does not replace them.

If you can't upgrade immediately, disable local evaluation when it is not needed, stop development workers when they are not in use, and avoid browsing untrusted websites from an account running a worker. These measures reduce exposure but do not correct the missing checks. Network restrictions remain necessary but do not alone resolve browser-mediated loopback access. Browser local-network protections provide defense in depth, not a substitute for upgrading.

### Credits {#notice-94-credits}

Camunda thanks [Aspandiyar Kurman](https://aspandos.com) for responsibly disclosing this vulnerability.

## Notice 93: Unauthenticated callback in RPA worker {#notice-93}

### Publication date

November 27, 2026

### Products affected

- Camunda RPA worker

### Impact

The RPA worker's BPMN-error callback accepts a job key, an error code, and variables without authenticating the caller or checking that the job belongs to the calling script's active execution. The worker forwards the command to Camunda using its configured cluster credentials.

An untrusted caller who can reach the worker API and supply an applicable job key can attempt to interrupt process execution and inject variables. Successful exploitation depends on the worker's cluster permissions and the job state. Camunda client authentication does not protect this incoming callback.

The callback remains available when `camunda.rpa.sandbox.enabled=false`, because production scripts use it.

### How to determine if the installation is affected

RPA worker 1.3.2 is confirmed to be affected. The complete affected version range is pending confirmation.

An installation is exposed when an untrusted caller can reach the worker's HTTP API and the worker has permission to send the requested BPMN error to Camunda. Disabling local evaluation alone does not remove this exposure.

### Solution

Upgrade to [RPA worker 1.3.3](https://github.com/camunda/rpa-worker/releases/tag/1.3.3) or later, including its compatible Python runtime. Upgrading is required to remediate this vulnerability; network restrictions are an alternative to reduce exposure if you can't upgrade immediately.

The patched worker requires a separate short-lived credential for each script execution and binds BPMN-error callbacks to the execution's associated job. The worker revokes the credential when execution completes, fails, or is canceled. The worker API token cannot authorize callbacks.

The updated `Camunda` Python library sends execution credentials automatically. Upgrade the worker and its Python runtime together; older libraries cannot authenticate callbacks to an upgraded worker. Static runtimes must include the updated library.

If you can't upgrade immediately, prevent untrusted access to the worker API through loopback binding, firewalls, and container network restrictions. Production jobs do not require a published container HTTP port. Restrict the worker's cluster permissions to those required by its tasks. Do not disable runtime callbacks as a workaround, because doing so breaks script functionality.

### Credits {#notice-93-credits}

Camunda thanks [Aspandiyar Kurman](https://aspandos.com) for responsibly disclosing this vulnerability.

## Notice 92: Cross-cluster tokens accepted by gRPC {#notice-92}

### Publication date

November 27, 2026

_Updated on November 29, 2026: clarified the impact, the affected component, and the recommendation._

### Products affected

- Camunda Orchestration Cluster: only the gRPC API

### Impact

On Camunda 8 SaaS, the gRPC API of the Orchestration Cluster allowed authentication with access tokens that were issued for another cluster, including clusters of other organizations. The REST API, Operate, and Tasklist were not affected.

In affected versions, the gRPC API did not check that a token was issued for its cluster. Anyone with client credentials for any SaaS cluster could authenticate on the gRPC API of another SaaS cluster. The attacker needs the ID of the target cluster.

The impact depends on the authorization settings of the target cluster:

- If authorizations are disabled, the attacker has full access to the gRPC API. For example, they can deploy resources, start and cancel process instances, and activate and complete jobs. Activating jobs exposes process variables and the values of secrets that the jobs reference.
- If authorizations are enabled, the attacker has no permissions by default. The attacker only gets permissions that the target cluster grants to the client ID of the attacker, or through a mapping rule that matches the token of the attacker. Without such permissions, commands are rejected, but the topology request still returns the cluster version and partition layout.

This issue only affects Camunda 8 SaaS. Self-Managed installations are not affected.

Camunda is not aware of any exploitation of this vulnerability.

### How to determine if the installation is affected

A Camunda 8 SaaS cluster was vulnerable if it ran one of these versions before the fix was deployed:

- Camunda 8.10.0-alpha3, 8.10.0-alpha4, and 8.10.0-alpha5.1
- Camunda 8.10.0 to 8.10.11
- Camunda 8.11.0-alpha1

Camunda 8.9 and earlier are not affected.

### Solution

Camunda has provided the following releases that contain the fix:

- Camunda 8.10.12, part of the Camunda 8.10+gen11 [generation](/reference/glossary.md#generation) on Camunda 8 SaaS
- A hotfix for Camunda 8.11.0-alpha1, deployed into the existing Camunda 8.11-alpha1 generation on Camunda 8 SaaS

The fix was deployed to Camunda 8 SaaS with a forced update rollout:

- Clusters on Camunda 8.11.0-alpha1: November 26, 2026, 23:08 UTC
- Clusters on Camunda 8.10.0 to 8.10.11, updated to 8.10.12: November 27, 2026, 00:53 UTC

Clusters on Camunda 8.10.0-alpha3, 8.10.0-alpha4, and 8.10.0-alpha5.1 don't get the fix. Camunda suspended all of these clusters and will remove them by December 4, 2026.

No action is required to apply the fix on Camunda 8 SaaS.

**Recommendation**: Review your clusters for unexpected deployments, process instances, or job activity. If you find any, contact Camunda support.

By default, the [audit log](/components/audit-log/overview.md) doesn't record operations of clients. It records them only if you selected client operations on the [Audit Log tab of the cluster](/components/saas/clusters/configure-audit-log.md). It never records job activations or the topology request. If the audit log shows no unexpected activity, this doesn't prove that no access occurred.

## Notice 91: SSRF via Git sync {#notice-91}

### Publication date

November 27, 2026

### Products affected

- Camunda Hub
- Camunda Web Modeler

### Impact

Git sync sent requests to a user-configured API base URL without validating it. A user who can change the Git sync settings of a process application could make the Hub or Web Modeler server send requests to internal addresses, such as a cloud metadata service or the Kubernetes API (server-side request forgery, SSRF). On Self-Managed, the Web Modeler and Hub UI don't offer this setting, so this requires calling the API directly.

Git sync with Azure DevOps isn't affected.

This issue affects Camunda 8 SaaS and Self-Managed.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You use Hub Self-Managed ≤ 8.10.7, or Web Modeler Self-Managed ≤ 8.9.16, ≤ 8.8.27, or ≤ 8.7.29.
- A user has permission to change the Git sync settings of a process application, for example with the Modeler role on a project they own.

### Solution

Camunda has provided the following releases which contain the fix:

- Hub Self-Managed 8.10.8
- Web Modeler Self-Managed 8.9.17, 8.8.28, 8.7.30

The fix validates the API base URL, and the address it resolves to, before each Git sync request. Hub and Web Modeler reject private, loopback, and link-local addresses.

**Note**: Update to the latest available patch version of your minor version.

The fix was deployed to Hub SaaS on November 19, 2026, 18:52 UTC. No action is required to apply the fix on Camunda 8 SaaS.

**Interim mitigation**:

- Restrict who can change the Git sync settings of process applications.
- Use network policies or egress filtering to block the Hub or Web Modeler server from reaching internal and cloud metadata addresses.

## Notice 90: Function injection in Connectors input {#notice-90}

### Publication date

November 26, 2026

### Products affected

- Camunda Connectors

### Impact

[Intrinsic functions](/components/connectors/advanced-topics/intrinsic-functions.md) are written as a JSON object with a `camunda.function.type` key, and the connector runtime runs them while it binds a connector's input. In affected versions, the runtime ran such an object wherever it appeared in the connector's input, including when it came from a process variable instead of the process model. Some intrinsic functions operate on documents with the permissions of the connector runtime, not those of whoever supplied the data. Under the following conditions, an attacker may be able to read, or create a public link to, a document stored in the cluster:

- The process uses [outbound connectors](/components/connectors/connector-types.md#outbound-connectors).
- Untrusted input reaches a process variable, for example through an inbound connector such as a webhook, a user task, or an API call. With an inbound webhook that doesn't require authentication, no credentials are needed.
- That process variable is passed into a connector field, for example an HTTP request body or an email body.
- The attacker knows a reference to the document (its document ID, store ID, and content hash), for example because document references appear in process variables they can see.
- The connector's destination is one the attacker controls or can observe, or the attacker can influence it through another process variable.

### How to determine if the installation is affected

You are using one of these component versions:

- Camunda Connectors ≤ 8.9.12, ≤ 8.8.21, or ≤ 8.7.27

and your processes match the conditions above. Camunda Connectors 8.6 doesn't support intrinsic functions and isn't affected.

### Solution

Camunda has released an intrinsic function allow-list for the connector runtime. The runtime only runs an intrinsic function call that the deployed BPMN process declares in the connector element's own input mappings, and refuses calls that arrive through process variables, job variables, connector results, or inbound connector payloads. The allow-list is enabled by default and always fails closed. This is a breaking change: a process that builds an intrinsic function call in a process variable and passes it to a connector field stops working after the upgrade. Declare the call in the connector's input mappings instead. See [declare intrinsic function calls in the process model](/components/connectors/advanced-topics/intrinsic-functions.md#declare-calls) and the [intrinsic function allow-list](/self-managed/components/connectors/connectors-configuration.md#intrinsic-function-allow-list) configuration.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.10.0, 8.9.13, 8.8.22, 8.7.28

On Camunda 8 SaaS, this fix is included automatically unless you've opted out of [auto-updates](/components/saas/auto-updates.md), in which case you'll need to update your cluster manually.

**Interim mitigation**:

- Review your process deployments against the conditions above.
- Require authentication on inbound webhooks, for example HMAC or an authorization header.
- Before untrusted data reaches a connector field, reject or remove values that contain the `camunda.function.type` key.
- If a process may be affected, review which documents its connectors could reach, and delete documents whose public links may have been shared.

## Notice 89: Unauthorized user changes in SaaS {#notice-89}

### Publication date

November 26, 2026

### Products affected

- Camunda 8 SaaS

### Impact

On Camunda 8 SaaS, an authenticated user or API client could trigger changes to user records without being authorized to do so.
This could include deleting users or modifying user accounts, including those in other organizations.

This issue only affects Camunda 8 SaaS. Self-Managed installations are not affected.

Camunda is not aware of any known exploitation.

### How to determine if the installation is affected

Only Camunda 8 SaaS was affected. Self-Managed installations are not affected.

Review your organization's users for accounts that were deleted or changed in a way you did not expect.

### Solution

The fix was deployed to Camunda 8 SaaS on July 20, 2026, 13:57 UTC.
No upgrade is required. If you find unexpected changes to users in your organization, contact Camunda support.

## Notice 88: Bitbucket token exposed in Web Modeler {#notice-88}

### Publication date

November 26, 2026

### Products affected

- Camunda Web Modeler

### Impact

When Git sync was configured with Bitbucket Cloud or Bitbucket Data Center, Web Modeler returned the stored Bitbucket access token in cleartext in the Git sync settings of a process application.
Any user with permission to view the Git sync settings of the process application could read the token, including users who don't have permission to manage it.

Git sync with GitHub, GitLab, and Azure DevOps is not affected.
Bitbucket Git sync is not available in Web Modeler 8.7 and earlier, so these versions are not affected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You use Web Modeler Self-Managed ≤ 8.9.8 or ≤ 8.8.19. Hub Self-Managed 8.10.0 and later contain the fix and are not affected.
- You configured Git sync with Bitbucket Cloud or Bitbucket Data Center for at least one process application.

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.9.9, 8.8.20

**Note**: Update to the latest available patch version of your minor version.

The fix was deployed to Web Modeler SaaS on September 18, 2026, 05:57 UTC. No action is required to apply the fix on Camunda 8 SaaS.

Camunda recommends that you rotate the Bitbucket access tokens used for Git sync in all process applications, and update the Git sync settings with the new tokens.

## Notice 87: Unsafe deserialization of web sessions {#notice-87}

### Publication date

November 25, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)

### Impact

When persistent web sessions are enabled, the Orchestration Cluster stores the web login session in its secondary storage: the `camunda-web-session-8.8.0_` index in Elasticsearch or OpenSearch, or the `WEB_SESSION` table in a relational database. In affected versions, it reads the stored session attributes back with Java deserialization that accepts any class.

The Orchestration Cluster also shipped commons-collections 20040616. This old build doesn't have the protection that commons-collections 3.2.2 added against [CVE-2015-7501](https://nvd.nist.gov/vuln/detail/CVE-2015-7501) (also tracked as SONATYPE-2015-0002).

Together, these let an attacker who can write to the session index or table store a crafted session. When the Orchestration Cluster reads it, the attacker can run arbitrary code with the permissions of the Orchestration Cluster process. The Orchestration Cluster reads stored sessions when it removes expired sessions and when a request presents a session cookie.

The attack isn't possible through the Orchestration Cluster REST or gRPC APIs. It requires write access to the secondary storage.

### How to determine if the installation is affected

Your installation is affected only if you use one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.9, ≤ 8.9.28, or ≤ 8.8.46

and persistent web sessions are enabled. The Camunda Helm chart enables them by default when secondary storage is configured. Outside the Helm chart, they are enabled when one of these properties is `true`:

- `camunda.persistent.sessions.enabled`
- `camunda.security.session.persistent.enabled` (8.10)
- `camunda.operate.persistentSessionsEnabled` (Deprecated)
- `camunda.operate.persistent.sessions.enabled` (Deprecated)
- `camunda.tasklist.persistentSessionsEnabled` (Deprecated)
- `camunda.tasklist.persistent.sessions.enabled` (Deprecated)

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.10, 8.9.29, 8.8.47

These releases ship commons-collections 3.2.2 and only accept the expected classes when they read a stored session.

If you can't upgrade yet, make sure only the Orchestration Cluster can write to its secondary storage: turn on authentication in Elasticsearch, OpenSearch, or the database, and limit network access to it.

## Notice 86: Cross-tenant job access {#notice-86}

### Publication date

November 25, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)

### Impact

Camunda 8.10 was affected by a bug that allowed job workers to receive jobs from tenants they were not assigned to if multi-tenancy was enabled.

A job worker that opens a job stream names the tenants it wants jobs from. The worker could also name tenants it is not assigned to and then receive those tenants' jobs, including their variables. These jobs stayed locked for that worker until their timeout, so the tenant's own workers did not receive them in the meantime.

Job polling (activating jobs on demand) is unaffected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You use Camunda Orchestration Cluster ≤ 8.10.10. Versions 8.9 and earlier are not affected.
- Multi-tenancy is enabled.
- At least one job worker has job streaming enabled.
- An authenticated client opens a job stream for tenants it is not assigned to.

### Solution

Camunda has provided the following release, which contains the fix:

- Camunda Orchestration Cluster 8.10.11

No configuration workaround is available.

On Camunda 8 SaaS, this fix is included automatically unless you've opted out of [auto-updates](/components/saas/auto-updates.md), in which case you'll need to update your cluster manually.

## Notice 85: Cross-tenant data in search endpoints {#notice-85}

### Publication date

November 25, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)

### Impact

A bug in the permission and tenant checks for some search and statistics endpoints allowed users to read data they did not have permission to access, such as data from other tenants. This did not allow users to change data.

If you use an RDBMS as secondary storage:

- **Variable search:** If the search was filtered by the variable value using `$like`, it also returned variables with large values, such as long text or large JSON documents. These variables came from all tenants and process definitions, including ones the user had no access to.
- **User task search:** Some users had only [property-based user task authorizations](/components/admin/authorization.md#configure-property-based-user-task-authorizations), which grant access to tasks where the user is the assignee, a candidate user, or a member of a candidate group. If none of these authorizations applied to the user, they saw all user tasks of their tenants instead of none. Example: a user who isn't a member of any group and whose only authorization covers tasks for their candidate groups.
- **Audit log search:** Users with permission to read the audit log but not assigned to any tenant could view entries from all tenants.
- **Role member search:** Users with read permission for one role saw the members of all roles.
- **Usage metrics:** Users without the `READ_USAGE_METRIC` permission saw usage numbers. The number of task users also counted all tenants, not only the user's tenants.
- **Batch operation item search:** Users without read permission for batch operations saw all batch operation items.

With all secondary storages (Elasticsearch, OpenSearch, and RDBMS):

- **Job error statistics:** Users with permissions to some processes saw the error codes and messages for all processes.
- **Batch operation search:** Users with read permission for some batch operations saw all batch operations.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You use Camunda Orchestration Cluster ≤ 8.10.10, ≤ 8.9.29, or ≤ 8.8.47.
- At least one of the following applies:
  - You use an RDBMS as secondary storage, and enable authorizations or multi-tenancy.
  - Authorizations are enabled, and some users have permissions only for specific process definitions or batch operations.
- An authenticated user calls the affected endpoints of the Orchestration Cluster REST API.

In 8.8, only the **variable search**, **usage metrics**, **batch operation item search**, and **batch operation search** are affected.

### Solution

Camunda has provided the following releases that contain the fix:

- Camunda Orchestration Cluster 8.10.11, 8.9.30, 8.8.48

No configuration workaround is available.

On Camunda 8 SaaS, only the job error statistics and the batch operation search are affected, because SaaS uses Elasticsearch as secondary storage, not an RDBMS. The fix is included automatically unless you've opted out of [auto-updates](/components/saas/auto-updates.md), in which case you'll need to update your cluster manually.

## Notice 84: Unauthenticated admin creation {#notice-84}

### Publication date

November 25, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)

### Impact

A bug in the initial-admin setup allowed unauthenticated users to create an administrator user. This applies to installations configured to use Basic authentication (`camunda.security.authentication.method: basic`, the default) where admin rights are granted only through groups, and no user is assigned directly to the admin role.

With Basic authentication, a new cluster offers a one-time setup step to create the first admin user. This step uses the create admin user endpoint (`POST /v2/setup/user`), which does not require authentication. It is meant to be available only until the admin role has a member. The check counted only users assigned directly to the admin role. If the admin role had only groups as members, the setup step would remain available, and anyone who could access the REST API could create an additional admin user.

With the fix, the setup step is available only while the admin role has no members. Existing admin users and groups retain their access, and no configuration changes are needed.

Installations using OIDC are not affected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You use Camunda Orchestration Cluster ≤ 8.10.10, ≤ 8.9.29, or ≤ 8.8.47.
- You use Basic authentication (`camunda.security.authentication.method: basic`, the default).
- No user is assigned directly to the admin role, for example because only groups are assigned to it in the [configuration](/self-managed/components/orchestration-cluster/admin/overview.md#assign-users-clients-groups-or-mapping-rules-to-roles-via-configuration), or because an admin removed all users from the role.
- The Orchestration Cluster REST API is reachable over the network. The create admin user endpoint (`POST /v2/setup/user`) does not require authentication.

### Solution

Camunda has provided the following releases that contain the fix:

- Camunda Orchestration Cluster 8.10.11, 8.9.30, 8.8.48

Camunda 8 SaaS uses OIDC and is not affected.

## Notice 83: Java4Shell JVM buffer overflow {#notice-83}

### Publication date

November 19, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)
- Camunda Zeebe, Operate, and Tasklist (8.7 and 8.6)
- Camunda Optimize
- Camunda Management Identity (Identity in 8.6)
- Camunda Connectors
- Hub Self-Managed 8.10
- Web Modeler Self-Managed 8.6, 8.7, 8.8, and 8.9
- Camunda Keycloak images, and the Elasticsearch images that the Helm chart and Docker Compose files deploy
- Camunda 7 (7.23 and 7.24), Camunda 7 Optimize, Cawemo EE, and IAM

### Impact

Camunda components run on a Java runtime affected by [CVE-2026-114938](https://nvd.nist.gov/vuln/detail/CVE-2026-114938), also called Java4Shell, a heap buffer overflow in the Base64 decoding intrinsic of the OpenJDK HotSpot JVM. The vulnerability is in the Java runtime, not in Camunda code.

A single unauthenticated HTTP request makes the JVM write 62 bytes past a 50-byte heap buffer, which crashes the JVM when a live object sits immediately after that buffer. Camunda reproduced a crash through unauthenticated request paths in the Orchestration Cluster, Management Identity, Connectors, and Camunda 7 Run. On an unmodified JVM the write usually lands in unused heap space, so a reliable crash requires an attacker to shape the heap first. Camunda treats the issue as exploitable. Camunda has not demonstrated code execution.

Camunda 8 SaaS was mitigated on November 18, 2026, and requires no action.

### How to determine if the installation is affected

Your installation is affected only if you use one of these component versions:

- Camunda Orchestration Cluster ≤ 8.10.9, ≤ 8.9.28, or ≤ 8.8.46
- Camunda Zeebe, Operate, or Tasklist ≤ 8.7.45 or ≤ 8.6.42
- Camunda Optimize ≤ 8.10.9, ≤ 8.9.28, ≤ 8.8.46, ≤ 8.7.31, or ≤ 8.6.29
- Camunda Connectors ≤ 8.10.5, ≤ 8.9.19, ≤ 8.8.26, ≤ 8.7.32, or ≤ 8.6.36
- Camunda Management Identity ≤ 8.10.4, ≤ 8.9.14, ≤ 8.8.22, or ≤ 8.7.29
- Camunda Identity ≤ 8.6.35
- Hub Self-Managed ≤ 8.10.6
- Web Modeler Self-Managed ≤ 8.9.15, ≤ 8.8.26, or ≤ 8.7.29

and both of the following are true for the deployment that runs it:

- The component runs a Java runtime of OpenJDK 17.0.6 or later, or any release from 18 onward. OpenJDK 8, 11, and 17.0.0 through 17.0.5 are not affected. Every Camunda container image that Camunda examined runs a Java runtime in the affected range. If you install Camunda from a distribution archive, check the Java runtime that you supply.
- The host CPU supports the AVX-512 VBMI instruction set, which Intel Xeon Ice Lake and newer, and AMD Zen 4 and newer, support. Deployments on ARM64, including AWS Graviton, on older Intel and AMD server processors, or on emulated x86 are not affected, whatever Java runtime they use.

To check a node, run `grep -m1 '^flags' /proc/cpuinfo | tr ' ' '\n' | grep avx512vbmi`. If the command returns nothing, the workloads on that node are not affected.

### Solution {#notice-83-solution}

Camunda has provided the following releases which apply the mitigation by default:

- Camunda Orchestration Cluster 8.10.10, 8.9.29, 8.8.47
- Camunda Zeebe, Operate, and Tasklist 8.7.46, 8.6.43
- Camunda Optimize 8.10.10, 8.9.29, 8.8.47, 8.7.32, 8.6.30
- Camunda Connectors 8.10.6, 8.9.20, 8.8.27, 8.7.33, 8.6.37
- Camunda Management Identity 8.10.5, 8.9.15, 8.8.23, 8.7.30
- Camunda Identity 8.6.36
- Hub Self-Managed 8.10.7
- Web Modeler Self-Managed 8.9.16, 8.8.27, 8.7.30

If you can't upgrade yet, apply the mitigation manually: set the environment variable `JDK_JAVA_OPTIONS=-XX:-UseBASE64Intrinsics` on each Camunda container, and restart the container. Include the Keycloak and Elasticsearch containers that the Helm chart and Docker Compose files deploy, because they run their own Java runtime. The option disables the vulnerable code path, and stopped the memory corruption in every test that Camunda ran. Workloads that decode a lot of Base64 see a small performance cost.

Use `JDK_JAVA_OPTIONS` rather than `JAVA_OPTS`, because some images ignore `JAVA_OPTS` and others use it to replace their default settings. In the Camunda Helm chart, set the variable through the `env` key of each component, as described in [Helm chart application configuration](/self-managed/deployment/helm/configure/application-configs.md). An `env` list replaces the defaults of the chart rather than adding to them, so merge the variable into the `env` entries that you already set.

If you use the bundled `identityKeycloak` subchart of Camunda 8.7 to 8.9, set `JDK_JAVA_OPTIONS` through `identityKeycloak.extraEnvVars`. Do not put the option in `JAVA_OPTS_APPEND`. The subchart sets `JAVA_OPTS_APPEND` to `-Djgroups.dns.query=...`, and a `JAVA_OPTS_APPEND` entry in `extraEnvVars`, `extraEnvVarsCM`, or `extraEnvVarsSecret` replaces this value. Keycloak then does not start and logs `dns_query can not be null or empty`. The chart adds the flag to a `JDK_JAVA_OPTIONS` value that you set in `extraEnvVars`, but not to a value from `valueFrom`, `extraEnvVarsCM`, or `extraEnvVarsSecret`. In these sources, include `-XX:-UseBASE64Intrinsics` yourself.

A Java option only applies to processes that start after you set it, so the restart is required. To confirm that a container picked up the setting, do these checks. Always set the container with `-c`, because some pods also run init containers.

1. Examine the startup log of the container. The output must show `-XX:-UseBASE64Intrinsics`:

   ```shell
   kubectl logs <pod-name> -c <container-name> | grep "Picked up JDK_JAVA_OPTIONS"
   ```

   If the log no longer starts at container startup, do step 2.

2. Examine the environment of the container. The output must show `-XX:-UseBASE64Intrinsics`:

   ```shell
   kubectl exec <pod-name> -c <container-name> -- printenv JDK_JAVA_OPTIONS
   ```

Do not use `ps` to find the option. The JVM reads `JDK_JAVA_OPTIONS` from the environment, so the option is not on the process command line.

Do not use `java -XX:+PrintFlagsFinal -version` in the container to find the option. This command starts a new JVM, which reads `JDK_JAVA_OPTIONS` but not variables that only a startup script reads, such as `JAVA_OPTS` or `JAVA_OPTS_APPEND`. It does not show the settings of the JVM that runs the component.

### Update: releases with a patched Java runtime

_Updated on November 26, 2026._

The releases listed in the [solution](#notice-83-solution) disable the vulnerable code path, but their container images still contain an affected Java runtime, so container scanners keep reporting CVE-2026-114938 for them. The following releases ship container images with a patched Java runtime (OpenJDK 25.0.5.1, 21.0.13.1, or 17.0.21.1), which fixes the vulnerability:

- Camunda Orchestration Cluster 8.10.11, 8.9.30, 8.8.48
- Camunda Optimize 8.10.11, 8.9.30, 8.8.48
- Camunda Management Identity 8.10.6, 8.9.16, 8.8.24

:::warning
If you run a distribution archive on a Java runtime that you supply, use OpenJDK 21.0.13.1, 25.0.5.1, or later. If you can't update the Java runtime yet, keep setting `JDK_JAVA_OPTIONS=-XX:-UseBASE64Intrinsics` as described in the [solution](#notice-83-solution). Later releases will no longer set `-XX:-UseBASE64Intrinsics`.
:::

## Notice 82: Tomcat HTTP/2 DoS in Web Modeler {#notice-82}

### Publication date

November 9, 2026

### Products affected

- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-68763](https://nvd.nist.gov/vuln/detail/CVE-2026-68763), an uncontrolled
resource consumption flaw in Apache Tomcat (which is used as the embedded servlet container in Web Modeler's `restapi`
component). A memory leak occurs in the HTTP/2 handling when a client resets a stream, potentially allowing a
denial-of-service attack through memory exhaustion.

Web Modeler does not enable HTTP/2 by default. An installation is only affected if HTTP/2 is explicitly enabled
(`server.http2.enabled: true`) and Tomcat directly terminates HTTP/2 connections. For example, if an Ingress or load
balancer terminates HTTP/2 and forwards HTTP/1.1 internally, Tomcat never sees the HTTP/2 frames (and the vulnerable
code path would not be executed).

### How to determine if the installation is affected

You are using Web Modeler Self-Managed ≤ 8.9.10 with a custom HTTP/2 setup (see above).

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.9.11

**Note**: Update to the latest available patch version 8.9.15.

## Notice 81: HttpComponents DoS in Web Modeler {#notice-81}

### Publication date

November 9, 2026

### Products affected

- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-54399](https://nvd.nist.gov/vuln/detail/CVE-2026-54399), where a flaw in the
HTTP/1.1 message parser in Apache HttpComponents Core allows a remote attacker to cause a denial of service through
memory exhaustion by sending messages with an excessive number of headers or excessively long headers.

The vulnerable library is only used in outgoing HTTP requests from Web Modeler to the Camunda 8 Orchestration Cluster
API. To exploit the vulnerability, an attacker would need to be able to control or intercept the API responses through a
prior attack. Web Modeler's inbound HTTP requests are handled by a different library, so the vulnerable code path is not
reachable from external, untrusted client traffic.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.9.7, ≤ 8.8.24, or ≤ 8.7.28

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.9.8, 8.8.25, 8.7.29

**Note**: For 8.9 and 8.8, update to the latest available patch versions 8.9.15 and 8.8.26.

The fix was deployed to Web Modeler SaaS on August 25, 2026, 13:31 CET.

## Notice 80: eMudhra CA compromise in Java {#notice-80}

### Publication date

November 4, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)
- Camunda Zeebe, Operate, and Tasklist (8.7)
- Camunda Zeebe (8.6)
- Camunda Optimize
- Camunda Management Identity (Identity in 8.6)
- Camunda Connectors
- Hub Self-Managed 8.10
- Web Modeler Self-Managed 8.6, 8.7, 8.8, and 8.9
- Console Self-Managed 8.7, 8.8, and 8.9
- Camunda Keycloak images (`camunda/keycloak` and `registry.camunda.cloud/keycloak-ee/keycloak`)

### Impact

The certificate authority eMudhra reported that an attacker compromised some of its intermediate certificate authorities.
Oracle published two Java security alerts for this compromise:

- [CVE-2026-91403](https://www.cve.org/CVERecord?id=CVE-2026-91403) removes the root certificates "emSign ECC Root CA - G3" and "AAA Certificate Services" from the Java trust store.
- [CVE-2026-114820](https://www.cve.org/CVERecord?id=CVE-2026-114820) also removes "emSign Root CA - G1" and "emSign Root CA - G2".

The trust stores in the affected images contain some of these root certificates.

Exploitation requires an attacker who also controls the network path, for example through DNS poisoning or a compromised network device. The attacker can then do a man-in-the-middle attack on outgoing TLS connections from Camunda components, with a certificate that a compromised intermediate signed.

We have no evidence that an attacker used this against Camunda. This issue does not affect Camunda keys and secrets. No public Camunda endpoint uses an eMudhra certificate. If you suspect a man-in-the-middle attack on an outgoing connection, rotate the credentials that this connection sends.

### How to determine if the installation is affected

You are using:

- Camunda Orchestration Cluster ≤ 8.10.5, ≤ 8.9.25, or ≤ 8.8.43
- Camunda Zeebe, Operate, or Tasklist ≤ 8.7.43
- Camunda Zeebe ≤ 8.6.40
- Camunda Optimize ≤ 8.10.5, ≤ 8.9.25, ≤ 8.8.43, or ≤ 8.7.29
- Camunda Connectors ≤ 8.10.1, ≤ 8.9.16, ≤ 8.8.23, ≤ 8.7.29, or ≤ 8.6.33
- Camunda Management Identity ≤ 8.10.1, ≤ 8.9.11, ≤ 8.8.19, or ≤ 8.7.26
- Camunda Identity ≤ 8.6.33
- Hub Self-Managed ≤ 8.10.4
- Web Modeler Self-Managed ≤ 8.9.13, ≤ 8.8.24, ≤ 8.7.28, or ≤ 8.6.28
- Console Self-Managed ≤ 8.9.129, ≤ 8.8.146, or ≤ 8.7.114
- A Camunda Keycloak image built before October 22, 2026, or a Camunda Keycloak image for Keycloak 23, 24, or 25

To see when an image was built, run `docker inspect -f '{{.Created}}' <image>`.

### Solution

Camunda has provided the following releases which contain the fix for CVE-2026-91403 ("emSign ECC Root CA - G3" and "AAA Certificate Services" are removed from the trust stores):

- Camunda Orchestration Cluster 8.10.6, 8.9.26, 8.8.44
- Camunda Zeebe, Operate, and Tasklist 8.7.44
- Camunda Zeebe 8.6.41
- Camunda Optimize 8.10.6, 8.9.26, 8.8.44, 8.7.30
- Camunda Connectors 8.10.2, 8.9.17, 8.8.24, 8.7.30, 8.6.34
- Camunda Management Identity 8.10.2, 8.9.12, 8.8.20, 8.7.27
- Hub Self-Managed 8.10.5
- Web Modeler Self-Managed 8.9.14, 8.8.25, 8.7.29, 8.6.29
- Camunda Identity 8.6.34
- Console Self-Managed 8.9.130, 8.8.147, 8.7.115
- Camunda Keycloak images built on or after October 22, 2026:
  - `camunda/keycloak` with the `26.3.3` tag. This is the default image of the bundled `identityKeycloak` subchart in Camunda 8.7 to 8.9. This tag receives no more updates. For details, see [Keycloak support, security fixes, and upgrades](/self-managed/deployment/helm/configure/authentication-and-authorization/keycloak-support-and-upgrades.md).
  - `camunda/keycloak` with the `quay-26.8.1`, `quay-optimized-26.8.1`, or `latest` tag
  - `registry.camunda.cloud/keycloak-ee/keycloak` with the `26.8.1` tag, which `values-enterprise.yaml` uses in Camunda 8.7 to 8.9

If you use one of these Keycloak tags, pull the image again and restart Keycloak. With `imagePullPolicy: IfNotPresent` or a mirrored registry, the old image can stay in use. Update your mirror and make sure that the new image runs.

The base images for Keycloak 23, 24, and 25 receive no more updates, so these Camunda Keycloak images do not get the fix. If you use Keycloak 23, 24, or 25, upgrade to a fixed Keycloak 26 image. Refer to [Prepare a Keycloak upgrade](/self-managed/deployment/helm/configure/authentication-and-authorization/keycloak-support-and-upgrades.md#prepare-a-keycloak-upgrade).

Camunda has provided the following releases that also contain the fix for CVE-2026-114820 ("emSign Root CA - G1" and "emSign Root CA - G2" are also removed from the trust stores):

- Camunda Orchestration Cluster 8.10.9, 8.9.28, 8.8.46
- Camunda Zeebe, Operate, and Tasklist 8.7.45
- Camunda Zeebe 8.6.42
- Camunda Optimize 8.10.9, 8.9.28, 8.8.46, 8.7.31, 8.6.29
- Camunda Connectors 8.10.4, 8.9.19, 8.8.26, 8.7.32, 8.6.36
- Camunda Management Identity 8.10.4, 8.9.14, 8.8.22, 8.7.29
- Camunda Identity 8.6.35
- Hub Self-Managed 8.10.6
- Web Modeler Self-Managed 8.9.15, 8.8.26, 8.7.29, 8.6.29
- `camunda/keycloak` with the `quay-26.8.1`, `quay-optimized-26.8.1`, or `latest` tag, built on or after November 5, 2026
- `registry.camunda.cloud/keycloak-ee/keycloak` with the `26.8.2` tag, built on or after November 7, 2026. The `26.8.1` tag does not get this fix. Set the `26.8.2` tag in `values-enterprise.yaml`.

The other releases in the first list still trust "emSign Root CA - G1". Eclipse Temurin and Mozilla keep this root because it is not related to the compromised intermediates. To follow CVE-2026-114820, upgrade to a release in the second list or remove the root with the workaround below. The `camunda/keycloak:26.3.3` image does not get this fix, because this tag receives no more updates. Move to a fixed Keycloak 26 image.

Camunda Operate, Tasklist, and Optimize 8.6 are not affected by CVE-2026-91403. Their images use a trust store that does not contain the root certificates.

If you can't upgrade immediately, [remove the four root certificates from the Java truststore](/self-managed/deployment/helm/configure/tls.md#remove-a-ca-from-the-jvm-truststore) of the Camunda Java components that the Helm chart deploys. This procedure does not cover Keycloak or Console. For older versions of Camunda, read the guide to remove a CA from the JVM truststore in [8.6](https://unsupported.docs.camunda.io/8.6/docs/self-managed/setup/guides/remove-ca-jvm-truststore/) or [8.7](https://unsupported.docs.camunda.io/8.7/docs/self-managed/setup/guides/remove-ca-jvm-truststore/).

On Camunda 8 SaaS, if you disabled the automatic upgrade of your clusters, we recommend that you update them to the latest available patch version.

## Notice 79: HttpClient TLS hostname bypass {#notice-79}

### Publication date

November 2, 2026

### Products affected

- Zeebe
- Operate
- Tasklist
- Optimize

### Impact

[CVE-2026-71290](https://nvd.nist.gov/vuln/detail/CVE-2026-71290) is a TLS hostname verification bypass in the asynchronous client of Apache HttpClient 5 (`httpclient5` 5.4 through 5.6.3). Camunda uses this client to connect to Elasticsearch and OpenSearch. An attacker in a network position to intercept traffic (for example, through DNS spoofing or a compromised host on a shared network segment) can impersonate the search backend with a valid certificate for another domain. This can expose Basic authentication credentials sent to the backend, expose or modify process data in transit, and allow forged responses.

This notice covers the 8.6 line. For the 8.7 fixes, see [Notice 60](#notice-60).

### How to determine if the installation is affected

You are using one of the following components, and it connects to Elasticsearch or OpenSearch over TLS:

- Zeebe, Operate, or Tasklist ≤ 8.6.39
- Optimize ≤ 8.6.27

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe, Operate, Tasklist: 8.6.40
- Optimize: 8.6.28

## Notice 78: Tomcat HTTP/2 DoS in Identity {#notice-78}

### Publication date

November 2, 2026

### Products affected

Identity

### Impact

[CVE-2026-68763](https://nvd.nist.gov/vuln/detail/CVE-2026-68763) is an uncontrolled resource consumption flaw in Apache Tomcat. A memory leak occurs in the HTTP/2 handling when a client resets a stream.

Identity enables HTTP/2 by default, so an attacker who can reach its HTTP port can exhaust memory and cause a denial of service without authenticating. The flaw does not allow reading or changing data. Because Identity is central to multi-tenancy, an outage can disrupt the wider automation stack.

### How to determine if the installation is affected

You are using Identity before 8.6.34, with the default `server.http2.enabled: true`, and the Identity port is reachable by untrusted clients.

### Solution

Camunda has provided the following releases which contain the fix:

- Identity: 8.6.34 (included in the Camunda 8.6.41 Docker image)

As a workaround, set `server.http2.enabled` to `false`.

## Notice 77: LDAP login with empty password {#notice-77}

### Publication date

November 2, 2026

### Products affected

Operate, Tasklist

### Impact

[CVE-2026-41720](https://nvd.nist.gov/vuln/detail/CVE-2026-41720) is a flaw in Spring LDAP: bind requests with a non-empty username and an empty or null password are not rejected. In Operate or Tasklist with legacy LDAP authentication enabled (`ldap-auth` profile), an attacker who knows a valid username may authenticate with a blank password and gain access to the web application, if the LDAP directory accepts such binds. Other deployments are not affected.

### How to determine if the installation is affected

You are using Operate or Tasklist with the `ldap-auth` profile enabled, before 8.6.40.

### Solution

Camunda has provided the following releases which contain the fix:

- Operate, Tasklist: 8.6.40

As a workaround, configure your LDAP server to reject unauthenticated (empty-password) binds.

## Notice 76: Micrometer HTTP DoS {#notice-76}

### Publication date

November 2, 2026

### Products affected

Zeebe, Operate, Tasklist, Identity, and Optimize

### Impact

[CVE-2026-40984](https://nvd.nist.gov/vuln/detail/CVE-2026-40984) is a denial of service in Micrometer's HTTP request instrumentation. Spring Boot applies it automatically to all HTTP endpoints. An unauthenticated attacker who can reach any HTTP endpoint can send a specially crafted request that drives the instrumentation into excessive resource use, making the component unresponsive until restart. This affects availability only; it does not expose or modify data.

### How to determine if the installation is affected

You are using one of the following components with HTTP endpoints reachable by untrusted clients:

- Zeebe, Operate, Tasklist before 8.6.40
- Identity before 8.6.31
- Optimize before 8.6.27

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe, Operate, Tasklist: 8.6.40
- Identity: 8.6.31
- Optimize: 8.6.27

## Notice 75: Micrometer gRPC DoS in Zeebe {#notice-75}

### Publication date

November 2, 2026

### Products affected

Zeebe

### Impact

[CVE-2026-40983](https://nvd.nist.gov/vuln/detail/CVE-2026-40983) is a denial of service in Micrometer's gRPC server instrumentation. The Zeebe Gateway applies this interceptor to its public gRPC API with no way to disable it. An unauthenticated attacker with network access can send crafted gRPC requests and exhaust resources, making the gateway unresponsive until it is restarted. All client operations (job polling, deployments, message publication, and process instance creation) are interrupted. Operate, Tasklist, and Identity include the library but do not run a gRPC server, so they are not exploitable.

### How to determine if the installation is affected

You are using Zeebe before 8.6.40, with the gateway endpoint reachable by untrusted clients.

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe: 8.6.40

## Notice 74: Netty decompression DoS {#notice-74}

### Publication date

November 2, 2026

### Products affected

Zeebe

### Impact

[CVE-2026-42587](https://nvd.nist.gov/vuln/detail/CVE-2026-42587) is a decompression limit bypass in Netty. The `maxAllocation` limit is not enforced when the content encoding is Brotli, zstd, or Snappy. An unauthenticated attacker can send a small compressed payload that causes unbounded memory allocation. This leads to an out-of-memory denial of service on the Zeebe Gateway, whose Netty HTTP/2 endpoint is reachable from outside the cluster. Other components have a much lower likelihood. Data is not disclosed or modified.

### How to determine if the installation is affected

You are using Zeebe before 8.6.40, with the gateway endpoint reachable by untrusted clients.

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe: 8.6.40

## Notice 73: Netty request smuggling {#notice-73}

### Publication date

November 2, 2026

### Products affected

Zeebe, Operate, Tasklist, Identity, and Optimize

### Impact

[CVE-2026-42585](https://nvd.nist.gov/vuln/detail/CVE-2026-42585) is an HTTP request smuggling flaw in Netty. It comes from incorrect parsing of malformed `Transfer-Encoding` headers. If an affected component sits behind a reverse proxy, load balancer, or Ingress that parses the request boundary differently, an attacker can smuggle a second request past front-end checks such as authentication or WAF rules. Depending on the setup, this can lead to unauthorized access to protected endpoints, cache poisoning, or session abuse. HTTPS does not prevent it.

### How to determine if the installation is affected

You are using the following components behind a reverse proxy, load balancer, or Ingress:

- Zeebe, Operate, Tasklist before 8.6.40
- Identity before 8.6.31
- Optimize before 8.6.27

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe, Operate, Tasklist: 8.6.40
- Identity: 8.6.31
- Optimize: 8.6.27

## Notice 72: jackson-core number limit bypass {#notice-72}

### Publication date

November 2, 2026

### Products affected

Operate, Tasklist, and Zeebe Java Client (`io.camunda:zeebe-client-java`)

### Impact

[CVE-2026-68494](https://nvd.nist.gov/vuln/detail/CVE-2026-68494) is an incomplete fix for a number-length limit bypass in the non-blocking parser of `jackson-core`. The Zeebe Java Client (`io.camunda:zeebe-client-java`) uses that parser to read chunked API responses. Operate and Tasklist use the Zeebe Java Client and can be affected transitively. A malicious or compromised response could make the client process hang or run out of memory.

### How to determine if the installation is affected

You are using:

- Operate or Tasklist before 8.6.40, because these components use the affected Zeebe Java Client dependency
- Zeebe Java Client (`io.camunda:zeebe-client-java`) before 8.6.40 with a `jackson-core` version in the affected range, connecting to an endpoint you do not fully trust

### Solution

Camunda has provided the following releases which contain the fix:

- Operate, Tasklist, and Zeebe Java Client (`io.camunda:zeebe-client-java`): 8.6.40

## Notice 71: JDK TLS hang DoS {#notice-71}

### Publication date

November 2, 2026

### Products affected

Zeebe, Operate, Tasklist, Identity, and Optimize

### Impact

[CVE-2026-34282](https://nvd.nist.gov/vuln/detail/CVE-2026-34282) is a flaw in the networking component of the Oracle JDK shipped in Camunda container images (OpenJDK 21.0.10). A TLS peer can cause a blocking network call to hang indefinitely, which pins the handling thread. Enough requests can exhaust the web server's thread pool and make the component unresponsive to all users (denial of service).

Exploitation has strong preconditions. The component must run with OpenID Connect (OIDC) authentication against an identity provider reached over HTTPS, and the attacker must control or sit on the path to that identity provider. Confidentiality and integrity are not affected.

### How to determine if the installation is affected

You are using:

- Zeebe, Operate, Tasklist before 8.6.40
- Identity before 8.6.31
- Optimize before 8.6.27

### Solution

Camunda has provided the following releases which contain the fix:

- Zeebe, Operate, Tasklist: 8.6.40
- Identity: 8.6.31
- Optimize: 8.6.27

## Notice 70: Node.js Brotli RCE in Web Modeler {#notice-70}

### Publication date

October 26, 2026

### Products affected

- Camunda Web Modeler

### Impact

Web Modeler Self-Managed is affected by [CVE-2026-111497](https://nvd.nist.gov/vuln/detail/CVE-2026-111497), a critical-severity out-of-bounds write in the Node.js Brotli decoder that can allow remote code execution.

The Web Modeler Self-Managed 8.7 and 8.8 webapp images contain a Node.js runtime. An authenticated Web Modeler user can reach the affected decoder through the "import resources from URL" capability: the webapp server fetches URLs that the user supplies and automatically decodes Brotli-compressed responses. A server controlled by an attacker can return a crafted Brotli response that triggers the out-of-bounds write in the Node.js process.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.7.27, or ≤ 8.8.23

### Solution

Camunda has provided the following releases which contain the fix (Node.js 24.22.1):

- Web Modeler Self-Managed 8.7.28, 8.8.24

No action is necessary for Camunda SaaS.

## Notice 69: Critical PHP flaws, not exploitable {#notice-69}

### Publication date

October 26, 2026

### Products affected

- Hub Self-Managed 8.10
- Web Modeler Self-Managed 8.7, 8.8, and 8.9

### Impact

Two critical vulnerabilities in PHP ([CVE-2026-109618](https://github.com/php/php-src/security/advisories/GHSA-w8hw-w9fx-j79w) and [CVE-2026-109619](https://github.com/php/php-src/security/advisories/GHSA-6wmf-4rv5-p3rp)) were disclosed on 20 October 2026.
Our security and engineering teams have analyzed both in detail. We found no way to exploit them in any Camunda product.
Out of an abundance of caution, we have released updated images with the fixed PHP version.

#### Which products are concerned

- SaaS: Camunda SaaS does not use PHP and is not affected.
- Self-Managed: The websockets component of Hub (version ≤ 8.10.3) and Web Modeler (versions ≤ 8.9.12, ≤ 8.8.23, or ≤ 8.7.27) runs PHP 8.5.11, a version in the affected range.
- No other Camunda 8 component uses PHP.

#### Why the vulnerabilities cannot be exploited

Both vulnerabilities are in the way PHP processes incoming web requests when it runs inside a web server (for example
PHP-FPM or Apache with mod_php). The websockets component does not run PHP that way. It runs as a standalone process
that reads and validates requests itself, never uses PHP's request handling, and accepts only small, size-limited
messages. None of the attack paths described in the CVE advisories can reach it.

#### What you need to do

No immediate action is required. We recommend updating to the new images as part of your normal update process.

If your own policy requires it, you can stop the websockets component until you have updated.
Web Modeler and Hub keep working, and all modeling, saving, deployment, versioning and Git sync functionality is unaffected.
Only features that rely on real-time updates are affected while the component is stopped.

- Real-time collaboration: online presence, live diagram updates, live comments, attention markers and live changes to project permissions are not delivered. Collaborators see each other's changes only after reloading the page, concurrent changes might conflict / overwrite each other.
- AI copilot (8.8 and later): copilot responses are delivered through the websockets component and are not returned while it is stopped.
- Intelligent Document Processing (8.8 and later): extraction results are delivered through the websockets component and are not shown in the modeler while it is stopped.

### How to determine if the installation is affected

You are using:

- Hub ≤ 8.10.3
- Web Modeler ≤ 8.9.12, ≤ 8.8.23, or ≤ 8.7.27

### Solution

Camunda has provided the following releases which contain the fix (update to PHP 8.5.12):

- Hub 8.10.4
- Web Modeler 8.9.13, 8.8.24, 8.7.28

## Notice 68: PostgreSQL driver requireAuth bypass {#notice-68}

### Publication date

October 20, 2026

### Products affected

- Management Identity Self-Managed 8.8, 8.9, and 8.10
- Orchestration Cluster 8.9 and 8.10, when PostgreSQL is used as secondary storage (RDBMS)
- Web Modeler Self-Managed 8.8 and 8.9, when PostgreSQL is used as RDBMS
- Hub Self-Managed 8.10, when PostgreSQL is used as RDBMS

### Impact

The PostgreSQL JDBC driver (`org.postgresql:postgresql`) versions 42.7.11 to 42.7.13 used by Camunda are affected by [CVE-2026-107314](https://github.com/pgjdbc/pgjdbc/security/advisories/GHSA-rhp9-mr79-r74h). If the `requireAuth` connection property excludes every authentication method, or lists no method at all, the driver doesn't restrict the authentication method. A man-in-the-middle attacker between Camunda and PostgreSQL can then request cleartext password authentication and obtain the database password.

The following values trigger the issue:

- `requireAuth=!password,!md5,!gss,!sspi,!scram-sha-256,!none` (excludes every method)
- `requireAuth=,` (lists no method)

The `requireAuth` property has no default value, and Camunda doesn't set it. Only installations that set the property as described are affected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You run one of the following Camunda products on a version earlier than the fixed versions listed in the solution:
  - Management Identity 8.8 to 8.10
  - Orchestration Cluster 8.9 or 8.10 with PostgreSQL as secondary storage
  - Web Modeler 8.8 or 8.9 with PostgreSQL
  - Hub 8.10 with PostgreSQL
- The JDBC URL or datasource properties for the PostgreSQL connection set `requireAuth` to a value that excludes all authentication methods, or that contains no method.
- The database connection doesn't use TLS with full server verification (`sslmode=verify-full`).

### Solution

Camunda has provided the following releases which contain the fix (driver version 42.7.14):

- Orchestration Cluster: 8.10.4, 8.9.24
- Management Identity: 8.10.1, 8.9.11, 8.8.19
- Web Modeler: 8.9.11, 8.8.22
- Hub: 8.10.3

If your configuration sets `requireAuth` to one of the affected values, replace it with a positive list of the authentication methods your PostgreSQL server uses, for example `requireAuth=scram-sha-256`, before you upgrade. After the upgrade, the driver refuses connections that use a value excluding every method (SQLState `08004`), and rejects a value that lists no method as invalid (SQLState `22023`).

If you can't upgrade immediately, use one of these workarounds:

- Replace the `requireAuth` value with a positive list of allowed methods on your current version, as described above.
- Connect to PostgreSQL with `sslmode=verify-full`.

## Notice 67: Keycloak password reset takeover {#notice-67}

### Publication date

October 9, 2026

### Products affected

- Camunda Helm chart for Camunda 8.7, 8.8, and 8.9, when the bundled Keycloak subchart (`identityKeycloak`) uses the default Community Edition image

### Impact

Keycloak is affected by [CVE-2026-18963](https://github.com/advisories/GHSA-4gv3-mc9p-5wqc), a flaw in the reset-credentials flow. An unauthenticated attacker can force a password reset for any user without the email verification step, set new credentials, and take over the account, including administrator accounts.

The bundled Keycloak subchart in the Camunda 8.7, 8.8, and 8.9 Helm charts defaults to the Community Edition image `camunda/keycloak:26.3.3`. This image is based on the Bitnami Keycloak image, which Bitnami no longer updates. As a result, Camunda cannot publish a fixed image on this line, and the image will not receive this or any future fix.

Camunda SaaS is not affected.

### How to determine if the installation is affected

The following Keycloak versions are affected:

- ≥ 26.0.0, < 26.4.15
- ≥ 26.5.0, < 26.6.6
- ≥ 26.7.0, < 26.7.2

Your installation is affected if all of these conditions are true:

- You deploy Camunda 8.7, 8.8, or 8.9 with the Camunda Helm chart, and the bundled Keycloak subchart is enabled (`identityKeycloak.enabled: true`).
- You use the default `camunda/keycloak` image (tag `26.3.3`, any `26.3.3-*` rebuild tag, or the `bitnami-*` and `latest-bitnami` tags), or another Keycloak image with an affected version.

Camunda Helm chart 12.13.6 (Camunda 8.7), 13.13.2 (Camunda 8.8), 14.10.1 (Camunda 8.9), and later show a security warning when the rendered Keycloak image is affected.

If you run Keycloak outside the Camunda Helm chart, your installation is affected if your Keycloak version is in one of the affected ranges.

The Camunda 8.10 Helm chart does not include a bundled Keycloak subchart and is not affected. If you use your own Keycloak with Camunda 8.10, check your Keycloak version as described above.

### Solution

The following Keycloak versions contain the fix:

- 26.4.15
- 26.6.6
- 26.7.2

Camunda does not provide a fixed Community Edition image for the bundled Keycloak subchart. Use one of these options:

- **Use the Camunda enterprise images:** Enterprise customers can switch to the Bitnami Premium images provided by Camunda. The enterprise Keycloak image `registry.camunda.cloud/keycloak-ee/keycloak` receives security updates and contains the fix from version 26.7.2. Camunda Helm chart 12.13.4 (Camunda 8.7), 13.12.8 (Camunda 8.8), 14.8.5 (Camunda 8.9), and later use a fixed Keycloak version in `values-enterprise.yaml`.
- **Migrate away from the bundled Keycloak subchart:** Replace the bundled Keycloak with the Keycloak Operator, a managed service, or another maintained Keycloak deployment that runs a fixed version. For step-by-step instructions, see [migrate from Bitnami subcharts](/self-managed/deployment/helm/operational-tasks/migration-from-bitnami/index.md).

After you apply the fix, examine Keycloak events and user accounts for password resets that you do not expect, and reset the credentials of any affected accounts.

No action is necessary for Camunda SaaS.

## Notice 66: Optimize access check bypass {#notice-66}

### Publication date

October 7, 2026

### Products affected

- Camunda Optimize Self-Managed

### Impact

The Docker images `camunda/optimize:8.10.0` and `camunda/optimize:8.10.1` were available for a short time before the
Camunda 8.10 release announcement. These images contain a defect in the Optimize access check. In Self-Managed
installations that use Management Identity, users without the Optimize permission can get access to Optimize. This
includes read access to Optimize data, and changes to Optimize entities such as reports and dashboards.

Exploitation requires a user who can log in to the identity provider that Optimize uses. Unauthenticated access is not
possible.

We removed the affected images from Docker Hub. No official Camunda Helm chart release referenced these images. Camunda
SaaS is not affected.

### How to determine if the installation is affected

Your installation is affected if all of these conditions are true:

- You run Camunda Optimize Self-Managed with the image `camunda/optimize:8.10.0` or `camunda/optimize:8.10.1`. This
  includes images with these tags that you copied to your own registry. If you install with an official Camunda Helm
  chart release and do not override the Optimize image, you do not use these images.
- Optimize uses Management Identity for authentication.

Optimize 8.9 and earlier versions are not affected.

### Solution

Upgrade Optimize to version 8.10.2 immediately. Optimize 8.10.2 contains the fix.

If you used the image `camunda/optimize:8.10.0` or `camunda/optimize:8.10.1`:

1. Upgrade to `camunda/optimize:8.10.2`.
1. Remove the affected images from your private registries and image caches.
1. Examine the Optimize data, for example reports, dashboards and collections, for changes that you do not expect.

No action is necessary for Camunda SaaS.

## Notice 65: XSS in document endpoint {#notice-65}

### Publication date

October 7, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)
- Camunda Zeebe (8.7)

### Impact

The document endpoint of the Orchestration Cluster REST API rendered uploaded document content in the browser instead
of downloading it. A user allowed to upload documents could use this to run scripts in the application's origin with
the privileges of another user who opens the document, including administrators.

### How to determine if the installation is affected

You are using:

- Camunda Orchestration Cluster ≤ 8.9.22 or ≤ 8.8.40
- Camunda Zeebe ≤ 8.7.42

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.10.0, 8.9.23, 8.8.41
- Camunda Zeebe 8.7.43

The document endpoint now serves all document content with a `Content-Security-Policy: sandbox` header, and returns
documents as downloads (`Content-Disposition: attachment`), except for PDF files and images, which are still displayed
in the browser.

On Camunda 8 SaaS, this fix is included automatically unless you've opted out of
[auto-updates](/components/saas/auto-updates.md), in which case you'll need to update your cluster manually.

## Notice 64: RCE in FEEL engine {#notice-64}

### Publication date

September 21, 2026

### Products affected

- Camunda Orchestration Cluster (Zeebe, Operate, Tasklist)
- Camunda Connectors
- Camunda Web Modeler

### Impact

A remote code execution vulnerability was identified in Camunda's FEEL expression engine allowing execution of arbitrary code within the scope of a Camunda 8 server operating system process.

This vulnerability was identified by Camunda's Security Team, with no known report or exploit beyond our own security investigation. A CVE identifier has been requested and this notice will be updated once it is assigned. For further details, see [GHSA-vx3p-v6cf-vfjw](https://github.com/camunda/feel-scala/security/advisories/GHSA-vx3p-v6cf-vfjw).

### How to determine if the installation is affected

You are using:

- Camunda Orchestration Cluster ≤ 8.9.19 or ≤ 8.8.37
- Camunda Zeebe, Operate, or Tasklist ≤ 8.7.39
- Camunda Connectors ≤ 8.9.10, ≤ 8.8.19, or ≤ 8.7.25
- Web Modeler ≤ 8.9.8, or ≤ 8.8.19

Any component that bundles `org.camunda.feel:feel-engine` up to and including 1.22.0 is affected. Versions older than the ones listed above, including versions that have reached end of maintenance, are also affected, with the exception of Web Modeler, where versions below 8.8.0 are not affected.

Exploitation requires one of the following:

- The attacker is an authenticated and authorized user of the Camunda Orchestration Cluster REST API 8.9+ who has the privilege to invoke the [Evaluate Expression API](/apis-tools/orchestration-cluster-api-rest/specifications/evaluate-expression.api.mdx). The authorization requires:
  - Permission granted to user or client (directly or via role)
  - Resource type: `EXPRESSION`
  - Permission: `EVALUATE`
  - By default, this permission is granted as part of the admin role
- The attacker is an authenticated and authorized user who has the privilege to deploy BPMN or DMN to the Camunda Orchestration Cluster:
  - Prior to 8.8: API access (gRPC or REST)
  - Starting 8.8: via gRPC or REST
  - The authorization requires:
    - Permission granted to user or client (directly or via role)
    - Resource type: `Resource`
    - Permission: `CREATE`
    - By default, this permission is granted as part of the admin role
- The attacker is an authenticated and authorized user of Camunda Web Modeler ≤ 8.9.8 or ≤ 8.8.19

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Orchestration Cluster 8.9.21, 8.8.39
- Camunda Zeebe, Operate, Tasklist 8.7.41
- Camunda Connectors 8.9.12, 8.8.21, 8.7.27
- Web Modeler Self-Managed 8.9.9, 8.8.20

These releases bundle a patched FEEL engine (1.22.1, 1.21.1, 1.20.3, 1.19.6, 1.18.6, 1.17.13, 1.16.6, or 1.15.5, depending on the component). If you embed the FEEL engine directly, upgrade `org.camunda.feel:feel-engine` to the patched version of your 1.x line.

Camunda 8 SaaS was fully remediated on September 12 and 13, 2026, ahead of this notice. All clusters across all supported versions, and Web Modeler SaaS, were updated to patched builds; no action is required on your part. Clusters that were suspended at that time receive the patched version when they resume.

## Notice 63: Jetty smuggling and DoS flaws {#notice-63}

### Publication date

September 21, 2026

### Products affected

- Camunda Optimize

### Impact

The application was vulnerable to the following vulnerabilities in the embedded Eclipse Jetty web server:

- [CVE-2026-19203](https://nvd.nist.gov/vuln/detail/CVE-2026-19203), where a flaw in HTTP/1.1 chunked request parsing accepts a lone line feed (`LF`) character as a terminator in parts of chunked requests. When deployed behind an intermediary reverse proxy that requires strict `CRLF` delimiters, this discrepancy in request boundary interpretation can lead to HTTP request smuggling.
- [CVE-2026-12611](https://nvd.nist.gov/vuln/detail/CVE-2026-12611), where a race condition in the HTTP/2 server implementation when handling concurrent `RST_STREAM` and `GOAWAY` frames from a client can cause write-blocked threads to never be unblocked, potentially leading to thread exhaustion and a Denial of Service. The default Camunda Optimize configuration is not exploitable; this vulnerability only applies when HTTP/2 support is explicitly enabled (`container.http2Enabled: true`).

### How to determine if the installation is affected

You are using:

- Camunda Optimize ≤ 8.7.27

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Optimize 8.7.28

## Notice 62: jsoup XML memory exhaustion {#notice-62}

### Publication date

September 8, 2026

### Products affected

- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-75140](https://nvd.nist.gov/vuln/detail/CVE-2026-75140) in `jsoup`'s
`XmlTreeBuilder` which could allow an attacker to exhaust JVM heap memory by supplying a deeply nested XML document (in
this case a BPMN or DMN diagram) with uniquely-namespaced elements.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.9.7, ≤ 8.8.18, or ≤ 8.7.25

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.9.8, 8.8.19, 8.7.26

The fix was deployed to Web Modeler SaaS on August 29, 2026, 10:35 CET.

## Notice 61: Secret disclosure in Connectors {#notice-61}

### Publication date

September 8, 2026

### Products affected

- Camunda Connectors

### Impact

The connector runtime resolves a secret reference (for example, `{{secrets.MY_API_KEY}}`) wherever that literal text appears in a connector's input, without restricting resolution to the field where the reference was declared. Under the following conditions, an attacker may be able to cause a connector to resolve and disclose a secret outside its intended scope:

- The process uses [connectors](/components/connectors/introduction.md) and [secrets](/components/saas/clusters/manage-secrets.md).
- Untrusted input reaches a process variable — for example, through a user task, an inbound connector such as a webhook or email, or an API call.
- That process variable is passed, unsanitized, into a connector field (for example, an email body or an HTTP request field).
- The attacker can guess or know the name of a secret that exists in that context. This does not require knowing the secret's value, only its name.
- The connector's destination is one the attacker controls or can observe, or the attacker can also influence the destination itself (for example, a recipient address or URL supplied through another process variable).

### How to determine if the installation is affected

You are using:

- Camunda Connectors 8.1.x through 8.9.x, on Self-Managed or SaaS, with connectors and secrets configured as described above.

### Solution

Camunda has released a secret filter for the connector runtime, defaulting to `STRICT` mode. In `STRICT` mode, a connector only resolves a secret that's present for that specific field in the deployed BPMN XML, which structurally closes this vulnerability for both outbound and inbound connectors. This is a breaking change: after upgrading, a connector field that relied on resolving an undeclared secret stops resolving it. See [secret filter](/self-managed/components/connectors/connectors-configuration.md#secret-filter) for configuration details, including how to change the mode.

Camunda has provided the following releases which contain the fix:

- Camunda Connectors 8.9.10, 8.8.19, 8.7.25, 8.6.28

On Camunda 8 SaaS, this fix is included automatically unless you've opted out of [auto-updates](/components/saas/auto-updates.md), in which case you'll need to update your cluster manually. You can also change the mode per cluster in [cluster settings](/components/saas/clusters/settings.md#secret-filter-mode).

**Interim mitigation**:

- Review your process deployments against the preconditions above.
- If a process may be affected, search its process instance variables for a secret-reference literal — for example, using the [Search process instances API](/apis-tools/orchestration-cluster-api-rest/specifications/search-process-instances.api.mdx) with a `$like` filter on 8.8 and later. This check is not conclusive: it only reflects the variable's current value, within your retention period.
- Adjust the affected process so the preconditions above no longer hold, or sanitize the process variable to remove secret-reference syntax before it reaches a connector field.
  - Sanitize the respective process variable for example by replacing `secrets` keyword: `= replace(emailBody, "secrets?\.", "secretx_", "i")`
- Rotate any secret that may have been exposed, following your organization's secret-management procedures.

## Notice 60: HttpClient TLS hostname bypass {#notice-60}

### Publication date

September 2, 2026

### Products affected

- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize

### Impact

The application was vulnerable to [CVE-2026-71290](https://nvd.nist.gov/vuln/detail/CVE-2026-71290), where the embedded `httpclient5` library's asynchronous transport, used to connect to the Elasticsearch/OpenSearch secondary storage, skipped hostname verification during the TLS handshake. An attacker positioned to intercept network traffic between the affected component and its Elasticsearch/OpenSearch backend (for example, via DNS spoofing, BGP hijacking, or a compromised host on a shared network segment) could impersonate the backend, intercept the Basic authentication credentials sent to it, read or tamper with process data (including variables and process instance data) in transit, and inject forged responses back to the application. Exploitation requires this man-in-the-middle network position; it does not require bypassing authentication on the application's own API. Camunda is not aware of any known exploitation of this vulnerability.

### How to determine if the installation is affected

You are using:

- Camunda Zeebe ≤ 8.7.37
- Camunda Tasklist ≤ 8.7.37
- Camunda Operate ≤ 8.7.37
- Camunda Optimize ≤ 8.7.26

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Zeebe 8.7.38
- Camunda Tasklist 8.7.38
- Camunda Operate 8.7.38
- Camunda Optimize 8.7.27

## Notice 59: Undertow request smuggling {#notice-59}

### Publication date

July 29, 2026

### Products affected

- Camunda Web Modeler

### Impact

The version of `undertow-core` used by Camunda Web Modeler was affected by the following vulnerabilities which could potentially allow an attacker to perform request smuggling by exploiting flaws in the HTTP request header parsing:

- [CVE-2026-28367](https://nvd.nist.gov/vuln/detail/CVE-2026-28367)
- [CVE-2026-28368](https://nvd.nist.gov/vuln/detail/CVE-2026-28368)
- [CVE-2026-28369](https://nvd.nist.gov/vuln/detail/CVE-2026-28369)

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.14, or ≤ 8.7.21

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.8.15, 8.7.22

## Notice 58: HttpComponents DoS in Web Modeler {#notice-58}

:::info
This notice contains incorrect information regarding the affected and patched versions, as the CVE was mistakenly attributed to a different library.
It was superseded by [notice 81](#notice-81).
:::

### Publication date

July 14, 2026

### Products affected

- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-54399](https://nvd.nist.gov/vuln/detail/CVE-2026-54399), where a flaw in the HTTP/1.1 message parser in Apache HttpComponents Core allows a remote attacker to cause a denial of service through
memory exhaustion by sending messages with an excessive number of headers or excessively long headers.

The vulnerable library is only used in outgoing HTTP requests from Web Modeler to the Camunda 8 Orchestration
Cluster API. To exploit the vulnerability, an attacker would need to be able to control or intercept the API responses through a prior attack. Web Modeler's inbound HTTP requests are handled by a different library, so the vulnerable code path is not reachable from external, untrusted client traffic.

### How to determine if the installation is affected

- ~~You are using Web Modeler Self-Managed ≤ 8.9.5, ≤ 8.8.16, or ≤ 8.7.23.~~

**Update (November 9, 2026)**: The versions are incorrect; see [notice 81](#notice-81) for the correct values.

### Solution

Camunda has provided the following releases which contain the fix:

- ~~Web Modeler Self-Managed 8.9.6, 8.8.17, 8.7.24~~

~~The fix was deployed to Web Modeler SaaS on July 8, 2026, 08:12 CET.~~

**Update (November 9, 2026)**: The versions and the SaaS deploy date are incorrect; see [notice 81](#notice-81) for the correct values.

## Notice 57: PostgreSQL channel binding downgrade {#notice-57}

### Publication date

July 14, 2026

### Products affected

- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-54291](https://nvd.nist.gov/vuln/detail/CVE-2026-54291), where database
connections configured with `channelBinding=require` can be silently downgraded from SCRAM-SHA-256-PLUS with channel
binding to plain SCRAM-SHA-256 without it, losing the man-in-the-middle protection the setting is meant to guarantee.

### How to determine if the installation is affected

- You are using Web Modeler Self-Managed ≤ 8.9.5, ≤ 8.8.16, or ≤ 8.7.23.
- _And_: You are using PostgreSQL with SCRAM authentication over SSL/TLS and `channelBinding=require`.

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.9.6, 8.8.17, 8.7.24

The fix was deployed to Web Modeler SaaS on July 8, 2026, 08:12 CET.

## Notice 56: logback code execution in Optimize {#notice-56}

### Publication date

July 14, 2026

### Products affected

- Camunda Optimize

### Impact

The application was vulnerable to [CVE-2026-13006](https://nvd.nist.gov/vuln/detail/CVE-2026-13006), an arbitrary code execution vulnerability in the `logback-core` library used by Camunda Optimize. An attacker who already has write access to the Logback configuration file, or the ability to inject an environment variable evaluated at startup, could execute arbitrary code in the Optimize process. Exploitation also requires the Janino library on the classpath and a Logback configuration that uses conditional (`<if>`) processing, both of which are present in Camunda Optimize. This vulnerability is not remotely exploitable; it requires an attacker to already hold privileged local access to the deployment.

### How to determine if the installation is affected

You are using:

- Camunda Optimize ≤ 8.7.24

### Solution

Camunda has provided the following release which contains the fix:

- Camunda Optimize 8.7.25

## Notice 55: Micrometer gRPC DoS {#notice-55}

### Publication date

July 1, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize

### Impact

The application was vulnerable to [CVE-2026-40983](https://nvd.nist.gov/vuln/detail/CVE-2026-40983), where an unauthenticated attacker can send a specially crafted gRPC request to trigger uncontrolled resource consumption inside Micrometer's gRPC instrumentation layer, rendering the affected component unresponsive until restarted.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.4, ≤ 8.8.13, or ≤ 8.7.20
- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Optimize ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.22

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.5, 8.8.14, 8.7.21
- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Camunda Optimize 8.9.10, 8.8.29, 8.7.23

## Notice 54: Micrometer HTTP DoS {#notice-54}

### Publication date

July 1, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-40984](https://nvd.nist.gov/vuln/detail/CVE-2026-40984), where an unauthenticated attacker can send a specially crafted HTTP request to trigger uncontrolled resource consumption inside Micrometer's HTTP instrumentation layer, rendering the affected component unresponsive until restarted.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.4, ≤ 8.8.13, or ≤ 8.7.20
- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Optimize ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.22
- Web Modeler Self-Managed ≤ 8.9.4, ≤ 8.8.15, or ≤ 8.7.22

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.5, 8.8.14, 8.7.21
- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Camunda Optimize 8.9.10, 8.8.29, 8.7.23
- Web Modeler Self-Managed 8.9.5, 8.8.16, 8.7.23

## Notice 53: Aurora PostgreSQL privilege escalation {#notice-53}

### Publication date

July 1, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-11400](https://nvd.nist.gov/vuln/detail/CVE-2026-11400), where a successful exploit grants the attacker elevated database privileges on Amazon Aurora PostgreSQL, potentially enabling unauthorized read/write access to all application data stored in the database.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.4
- Camunda Zeebe ≤ 8.9.10
- Camunda Tasklist ≤ 8.9.10
- Camunda Operate ≤ 8.9.10
- Camunda Optimize ≤ 8.9.10
- Web Modeler Self-Managed ≤ 8.9.4, ≤ 8.8.15, or ≤ 8.7.22

And your deployment is running on Amazon Aurora PostgreSQL with the AWS Advanced JDBC Wrapper configured to use the GlobalDatabasePlugin (for example, by setting `wrapperPlugins=globaldb` or equivalent in the JDBC connection URL). This is not the default Camunda configuration.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.5
- Camunda Zeebe 8.9.11
- Camunda Tasklist 8.9.11
- Camunda Operate 8.9.11
- Camunda Optimize 8.9.11
- Web Modeler Self-Managed 8.9.5, 8.8.16, 8.7.23

## Notice 52: DNS cache poisoning {#notice-52}

### Publication date

July 1, 2026

### Products affected

- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-47691](https://nvd.nist.gov/vuln/detail/CVE-2026-47691), where an attacker controlling a subdomain's name server can provide crafted NS records to poison the DNS cache for parent domains, potentially redirecting users to malicious servers and leading to information disclosure or integrity compromise.

### How to determine if the installation is affected

You are using:

- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Web Modeler Self-Managed ≤ 8.9.4, ≤ 8.8.15, or ≤ 8.7.22

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Web Modeler Self-Managed 8.9.5, 8.8.16, 8.7.23

## Notice 51: Crafted DNS responses {#notice-51}

### Publication date

July 1, 2026

### Products affected

- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-45674](https://nvd.nist.gov/vuln/detail/CVE-2026-45674), where a remote attacker can achieve information disclosure or data manipulation by crafting malicious DNS responses.

### How to determine if the installation is affected

You are using:

- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Web Modeler Self-Managed ≤ 8.9.4, ≤ 8.8.15, or ≤ 8.7.22

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Web Modeler Self-Managed 8.9.5, 8.8.16, 8.7.23

## Notice 50: Spring static resource DoS {#notice-50}

### Publication date

July 1, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize

### Impact

The application was vulnerable to [CVE-2026-41842](https://nvd.nist.gov/vuln/detail/CVE-2026-41842), where an attacker could send requests that are slow to resolve, keeping HTTP connections busy and potentially causing a Denial of Service. This is a Denial of Service vulnerability in Spring MVC and WebFlux static resource resolution. The default Camunda configuration is not exploitable; the vulnerability requires both versioned resource resolution to be enabled (for example, by setting `spring.web.resources.chain.strategy.content.enabled=true`) and static resources to be served from the filesystem (for example, by setting `spring.web.resources.static-locations=file:/...`), neither of which is present in the default configuration.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.4, ≤ 8.8.13, or ≤ 8.7.20
- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Optimize ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.22

And your deployment has versioned resource resolution enabled and static resources served from the filesystem.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.5, 8.8.14, 8.7.21
- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Camunda Optimize 8.9.10, 8.8.29, 8.7.23

## Notice 49: Spring static resource disclosure {#notice-49}

### Publication date

July 1, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-41841](https://nvd.nist.gov/vuln/detail/CVE-2026-41841), where an attacker could gain access to a protected static resource if a resource with the same name had previously been resolved from a publicly accessible handler and cached server-side. This is an information disclosure vulnerability in Spring MVC and WebFlux static resource handling. The default Camunda configuration is not exploitable; the vulnerability requires server-side resource-chain caching to be enabled (for example, by setting `spring.web.resources.chain.cache=true`) and at least one resource handler that serves authentication-protected assets, neither of which is present in the default configuration.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.4, ≤ 8.8.13, or ≤ 8.7.20
- Camunda Zeebe ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Tasklist ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Operate ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.33
- Camunda Optimize ≤ 8.9.9, ≤ 8.8.28, or ≤ 8.7.22
- Camunda Web Modeler ≤ 8.9.4, ≤ 8.8.15, or ≤ 8.7.22

And your deployment has server-side resource-chain caching enabled with at least one access-controlled resource handler configured.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.5, 8.8.14, 8.7.21
- Camunda Zeebe 8.9.10, 8.8.29, 8.7.34
- Camunda Tasklist 8.9.10, 8.8.29, 8.7.34
- Camunda Operate 8.9.10, 8.8.29, 8.7.34
- Camunda Optimize 8.9.10, 8.8.29, 8.7.23
- Camunda Web Modeler 8.9.5, 8.8.16, 8.7.23

## Notice 48: PostgreSQL driver SCRAM CPU exhaustion {#notice-48}

### Publication date

May 13, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-42198](https://nvd.nist.gov/vuln/detail/CVE-2026-42198), where an attacker with the privileges to impersonate or perform a man-in-the-middle (MITM) attack on the PostgreSQL server can force the JDBC driver to perform SCRAM authentication with a very large iteration count. This can lead to high CPU usage during the SCRAM PBKDF2 computation before authentication can fail. Web Modeler and Identity are affected by this CVE when run with their default configuration. Zeebe, Operate, and Tasklist are only affected in a self-managed setup when running the application with RDBMS as secondary storage with a PostgreSQL server configured as the endpoint.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.2, ≤ 8.8.11, or ≤ 8.7.18
- Camunda Zeebe ≤ 8.9.2, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Tasklist ≤ 8.9.2, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Operate ≤ 8.9.2, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Web Modeler ≤ 8.9.2, ≤ 8.8.13, or ≤ 8.7.20

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.3, 8.8.12, 8.7.19
- Camunda Zeebe 8.9.3, 8.8.24, 8.7.29
- Camunda Tasklist 8.9.3, 8.8.24, 8.7.29
- Camunda Operate 8.9.3, 8.8.24, 8.7.29
- Camunda Web Modeler 8.9.3, 8.8.14, 8.7.21

## Notice 47: Spring Boot temp directory takeover {#notice-47}

### Publication date

May 7, 2026

### Products affected

- Camunda Identity
- Camunda Zeebe
- Camunda Tasklist
- Camunda Operate
- Camunda Optimize
- Camunda Web Modeler

### Impact

The application was vulnerable to [CVE-2026-40973](https://nvd.nist.gov/vuln/detail/CVE-2026-40973), where a local attacker could take control of the embedded Spring Boot `ApplicationTemp` directory. If `server.servlet.session.persistent` is set to `true`, this could allow session hijacking or arbitrary code execution. Default Camunda 8 deployments are not affected.

### How to determine if the installation is affected

You are using:

- Camunda Identity ≤ 8.9.1, ≤ 8.8.11, or ≤ 8.7.18
- Camunda Zeebe ≤ 8.9.1, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Tasklist ≤ 8.9.1, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Operate ≤ 8.9.1, ≤ 8.8.23, or ≤ 8.7.28
- Camunda Optimize ≤ 8.9.1, ≤ 8.8.8, or ≤ 8.7.20
- Camunda Web Modeler ≤ 8.9.1, ≤ 8.8.13, or ≤ 8.7.20

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Identity 8.9.2, 8.8.12, 8.7.19
- Camunda Zeebe 8.9.2, 8.8.24, 8.7.29
- Camunda Tasklist 8.9.2, 8.8.24, 8.7.29
- Camunda Operate 8.9.2, 8.8.24, 8.7.29
- Camunda Optimize 8.9.2, 8.8.24, 8.7.21
- Camunda Web Modeler 8.9.2, 8.8.14, 8.7.21

## Notice 46: axios prototype pollution {#notice-46}

### Publication date

May 7, 2026

### Products affected

- Camunda Web Modeler

### Impact

The version of `axios` used by Camunda Web Modeler was affected by [CVE-2026-42264](https://github.com/advisories/GHSA-q8qp-cvcw-x6jj), a prototype pollution vulnerability in the HTTP adapter that could allow credential injection and request hijacking when `Object.prototype` is polluted by another dependency in the same process.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.13, or ≤ 8.7.20

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.8.14, 8.7.21

## Notice 45: Bouncy Castle empty signature accepted {#notice-45}

### Publication date

April 24, 2026

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate

### Impact

The application was vulnerable to [CVE-2026-5588](https://nvd.nist.gov/vuln/detail/CVE-2026-5588), where the PKIX CompositeVerifier in the embedded Bouncy Castle cryptography library could accept an empty signature sequence as valid, weakening certificate signature verification and potentially allowing acceptance of improperly signed certificates.

### How to determine if the installation is affected

You are using:

- Camunda Tasklist 8.9.0, ≤ 8.8.22, or ≤ 8.7.27
- Camunda Zeebe 8.9.0, ≤ 8.8.22, or ≤ 8.7.27
- Camunda Operate 8.9.0, ≤ 8.8.22, or ≤ 8.7.27

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Tasklist 8.9.1, 8.8.23, 8.7.28
- Camunda Zeebe 8.9.1, 8.8.23, 8.7.28
- Camunda Operate 8.9.1, 8.8.23, 8.7.28

## Notice 44: Bouncy Castle GOSTCTR weak encryption {#notice-44}

### Publication date

April 24, 2026

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate

### Impact

The application was vulnerable to [CVE-2025-14813](https://nvd.nist.gov/vuln/detail/CVE-2025-14813), where the GOSTCTR implementation in the embedded Bouncy Castle cryptography library used an incorrect one-byte counter and could not securely encrypt or decrypt more than 255 blocks, potentially compromising the confidentiality and integrity of data encrypted with this algorithm.

### How to determine if the installation is affected

You are using:

- Camunda Tasklist 8.9.0, ≤ 8.8.22, or ≤ 8.7.27
- Camunda Zeebe 8.9.0, ≤ 8.8.22, or ≤ 8.7.27
- Camunda Operate 8.9.0, ≤ 8.8.22, or ≤ 8.7.27

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Tasklist 8.9.1, 8.8.23, 8.7.28
- Camunda Zeebe 8.9.1, 8.8.23, 8.7.28
- Camunda Operate 8.9.1, 8.8.23, 8.7.28

## Notice 43: Spring Security headers not written {#notice-43}

### Publication date

April 7, 2026

### Products affected

- Management Identity
- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate
- Camunda Optimize
- Camunda Web Modeler

### Impact

When applications specify HTTP response headers for servlet applications using Spring Security, there is the possibility that the HTTP headers will not be written. This is related to [CVE-2026-22732](https://nvd.nist.gov/vuln/detail/CVE-2026-22732).

### How to determine if the installation is affected

You are using:

- Management Identity 8.7.4 - 8.7.10, 8.7.12 - 8.7.16, 8.8.0 - 8.8.2, or 8.8.5 - 8.8.9
- Zeebe 8.7.21 - 8.7.25
- Tasklist 8.7.21 - 8.7.25
- Operate 8.7.22 - 8.7.25
- Optimize 8.7.14 - 8.7.18 or 8.8.2 - 8.8.7
- Web Modeler Self-Managed ≤ 8.6.26, ≤ 8.7.18, or ≤ 8.8.11

### Solution

Camunda has provided the following releases which contain the fix:

- Management Identity 8.7.17, 8.8.10
- Zeebe 8.7.26
- Tasklist 8.7.26
- Operate 8.7.26
- Optimize 8.7.19, 8.8.8
- Web Modeler Self-Managed 8.6.27, 8.7.19, 8.8.12

The fix was deployed to Web Modeler SaaS on March 23, 2026, 17:26 CET.

## Notice 42: Tomcat client certificate revocation bypass {#notice-42}

### Publication date

March 9, 2026

### Products affected

- Management Identity

### Impact

The application was vulnerable to [CVE-2026-24734](https://nvd.nist.gov/vuln/detail/CVE-2026-24734), which allowed an attacker to bypass revocation checks of client SSL certificates if a certain server configuration was used.

### How to determine if the installation is affected

You are using:

- Management Identity ≤ 8.8.7, ≤ 8.7.14, or ≤ 8.6.27

### Solution

Camunda has provided the following releases which contain the fix:

- Management Identity 8.8.8, 8.7.15, 8.6.28

## Notice 41: fast-xml-parser DoS {#notice-41}

### Publication date

March 9, 2026

### Products affected

- Camunda Web Modeler

### Impact

The version of `fast-xml-parser` used by Camunda Web Modeler was affected by [CVE-2026-26278](https://nvd.nist.gov/vuln/detail/CVE-2026-26278), a vulnerability which could be exploited as a vector for denial of service attacks by forcing the parser to do an unlimited amount of entity expansions.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.8, ≤ 8.7.16, or ≤ 8.6.25

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.8.9, 8.7.17, 8.6.26

This issue does not affect Web Modeler SaaS.

## Notice 40: Tomcat flaws in Diagram Converter {#notice-40}

### Publication date

February 23, 2026

### Products affected

C7 to C8 Migration Tooling

### Impact

The version of Tomcat used by the Diagram Converter Webapp was affected by:

- [CVE-2025-66614](https://nvd.nist.gov/vuln/detail/CVE-2025-66614)
- [CVE-2026-24734](https://nvd.nist.gov/vuln/detail/CVE-2026-24734)

### How to determine if the installation is affected

You are using:

- C7 to C8 Migration Tooling 0.2.0 **AND**
- the Diagram Converter Webapp

### Solution

Camunda has released the **C7 to C8 Migration Tooling 0.2.1**, which includes the fix.

## Notice 39: fast-xml-parser crash {#notice-39}

### Publication date

February 10, 2026

### Products affected

- Camunda Web Modeler

### Impact

The version of `fast-xml-parser` used by Camunda Web Modeler was affected by [CVE-2026-25128](https://nvd.nist.gov/vuln/detail/CVE-2026-25128), a RangeError vulnerability that could crash any application that processes untrusted XML input.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.6, ≤ 8.7.15, or ≤ 8.6.24

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.8.7, 8.7.16, 8.6.25

The fix was deployed to Web Modeler SaaS on February 2, 2026, 15:15 CET.

## Notice 38: qs HTTP DoS {#notice-38}

### Publication date

January 8, 2026

### Products affected

- Camunda Web Modeler

### Impact

The version of `qs` used by Camunda Web Modeler was affected by CVE-2025-15284, an improper input validation vulnerability that allows HTTP DoS.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.4, ≤ 8.7.14, or ≤ 8.6.23

### Solution

Camunda has provided the following releases that contain the fix:

- Web Modeler Self-Managed 8.8.5, 8.7.15, 8.6.24

The fix was deployed to Web Modeler SaaS on January 7, 2026, 13:45 CET.

## Notice 37: Compressed input DoS and memory read {#notice-37}

### Publication date

December 12, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate

### Impact

The application is vulnerable to [CVE-2025-12183](https://nvd.nist.gov/vuln/detail/CVE-2025-12183), which allows remote attackers to cause denial of service and read adjacent memory via untrusted compressed input.

### How to determine if the installation is affected

You are using:

- Tasklist/Zeebe/Operate ≤ 8.8.6, ≤ 8.7.20, or ≤ 8.6.32

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist/Zeebe/Operate 8.8.7, 8.7.21, 8.6.33

## Notice 36: Oracle Java SE flaw in Identity {#notice-36}

### Publication date

December 3, 2025

### Products affected

- Management Identity

### Impact

The application is vulnerable to [CVE-2025-53066](https://nvd.nist.gov/vuln/detail/CVE-2025-53066), which allows an unauthenticated attacker with network access via multiple protocols to compromise Oracle Java SE, Oracle GraalVM for JDK, Oracle GraalVM Enterprise Edition. Successful attacks of this vulnerability can result in unauthorized access to critical data or complete access to all Oracle Java SE, Oracle GraalVM for JDK, Oracle GraalVM Enterprise Edition accessible data.

### How to determine if the installation is affected

You are using:

- Management Identity ≤ 8.8.2, ≤ 8.7.10, or ≤ 8.6.22

### Solution

Camunda has provided the following releases which contain the fix:

- Management Identity 8.8.3, 8.7.11, 8.6.23

## Notice 35: Aurora JDBC wrapper privilege escalation {#notice-35}

### Publication date

November 26, 2025

### Products affected

- Camunda Web Modeler Self-Managed
- Camunda Management Identity

### Impact

The embedded JDBC driver for Amazon Aurora PostgreSQL (`software.amazon.jdbc:aws-advanced-jdbc-wrapper`) was affected by
[CVE-2025-12967](https://nvd.nist.gov/vuln/detail/CVE-2025-12967), which may allow for privilege escalation to the `rds_superuser` role.
A low privilege authenticated user can create a crafted function that could be executed with permissions of other Amazon Relational Database Service (RDS) users.

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed ≤ 8.8.2, ≤ 8.7.12, or ≤ 8.6.21 with Amazon Aurora PostgreSQL
- Management Identity ≤ 8.8.1, ≤ 8.7.9, or ≤ 8.6.21 with Amazon Aurora PostgreSQL

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.8.3, 8.7.13, 8.6.22
- Management Identity 8.8.2, 8.7.10, 8.6.22

## Notice 34: MSSQL driver input validation {#notice-34}

### Publication date

November 11, 2025

### Products affected

- Camunda Web Modeler Self-Managed

### Impact

The version of the MSSQL JDBC driver `com.microsoft.sqlserver:mssql-jdbc` used by Web Modeler was affected by [CVE-2025-59250](https://nvd.nist.gov/vuln/detail/CVE-2025-59250), which allows improper input validation that could enable an attacker to perform spoofing over a network.

### How to determine if the installation is affected

You are using Web Modeler Self-Managed version ≤ 8.8.1 and Microsoft SQL Server as database vendor.

### Solution

Camunda has provided the following release which contains the fix:

- Web Modeler Self-Managed 8.8.2

## Notice 33: Unauthorized signal broadcast {#notice-33}

### Publication date

October 22, 2025

### Products affected

- Camunda Orchestration Cluster

### Impact

A bug in signal broadcast command processing allowed unauthorized users to trigger signal start events or signal intermediate catch events in certain process definitions without the required create or update permissions.

This did not allow users to access process definitions of other tenants, or leak any information about these process instances back to the unauthorized users.

### How to determine if the installation is affected

You are using:

- Orchestration Cluster 8.8.0

### Solution

Camunda has provided the following release which contains the fix:

- Orchestration Cluster 8.8.1

## Notice 32: Tomcat MadeYouReset in Identity {#notice-32}

### Publication date

October 21, 2025

### Products affected

- Camunda Management Identity

### Impact

The embedded Apache Tomcat was affected by [CVE-2025-48989](https://nvd.nist.gov/vuln/detail/CVE-2025-48989) which made Tomcat vulnerable to the MadeYouReset attack.

### How to determine if the installation is affected

You are using:

- Management Identity 8.7.0 - 8.7.4 or 8.7.6 - 8.7.7

### Solution

Camunda has provided the following release which contains the fix:

- Management Identity 8.7.8

## Notice 31: Undertow stream reset abuse {#notice-31}

### Publication date

October 16, 2025

### Products affected

- Camunda Web Modeler

### Impact

The embedded Undertow web server was affected by [CVE-2025-9784](https://nvd.nist.gov/vuln/detail/CVE-2025-9784),
a flaw where malformed client requests can trigger server-side stream resets without incrementing abuse counters.

This issue, referred to as the "MadeYouReset" attack, allows malicious clients to induce excessive server workload by
repeatedly causing server-side stream aborts and could be exploited to cause a denial of service (DoS).

### How to determine if the installation is affected

You are using:

- Web Modeler Self-Managed 8.8.0, ≤ 8.7.10, or ≤ 8.6.19

### Solution

Camunda has provided the following releases which contain the fix:

- Web Modeler Self-Managed 8.8.1, 8.7.11, 8.6.20

The fix was deployed to Web Modeler SaaS on October 14, 2025, 14:26 CET.

## Notice 30: Netty request smuggling {#notice-30}

### Publication date

October 7, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate
- Camunda Optimize
- Camunda Management Identity

### Impact

The embedded Netty was affected by [CVE-2025-58056](https://nvd.nist.gov/vuln/detail/CVE-2025-58056), an HTTP request
smuggling vulnerability in Netty. Incorrect parsing of chunked transfer encoding could allow attackers to craft
malicious requests that are interpreted inconsistently by proxies and Netty.

### How to determine if the installation is affected

You are using:

- Tasklist 8.7.0 - 8.7.12 or 8.5.0 - 8.5.22
- Zeebe 8.7.0 - 8.7.12 or 8.5.0 - 8.5.24
- Operate 8.7.0 - 8.7.12 or 8.5.0 - 8.5.20
- Optimize 8.7.0 - 8.7.9 or 8.6.0 - 8.6.16
- Management Identity 8.7.0 - 8.7.6 or 8.6.0 - 8.6.19 or 8.5.0 - 8.5.21

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist 8.7.13, 8.5.23
- Zeebe 8.7.13, 8.5.25
- Operate 8.7.13, 8.5.21
- Optimize 8.7.10, 8.6.17
- Management Identity 8.7.7, 8.6.20, 8.5.22

## Notice 29: DHE resource exhaustion in Zeebe {#notice-29}

### Publication date

October 3, 2025

### Products affected

- Camunda Zeebe

### Impact

Zeebe may be affected by [CVE-2024-41996](https://nvd.nist.gov/vuln/detail/CVE-2024-41996), which allows remote attackers to trigger expensive server-side DHE modular-exponentiation calculations, potentially causing asymmetric resource consumption and DoS attacks.

### How to determine if the installation is affected

You are potentially affected if you have configured Zeebe to accept DHE or ECDHE cipher suites through the `server.ssl.ciphers` property or `SERVER_SSL_CIPHERS` environment variable.

Default Zeebe installations are not affected.

### Solution

Configure the `server.ssl.ciphers` property or `SERVER_SSL_CIPHERS` environment variable to exclude DHE and ECDHE cipher suites. For example:

```
server.ssl.ciphers=TLS_RSA_WITH_AES_256_GCM_SHA384,TLS_RSA_WITH_AES_128_GCM_SHA256,TLS_RSA_WITH_AES_256_CBC_SHA256,TLS_RSA_WITH_AES_128_CBC_SHA256,TLS_RSA_WITH_AES_256_CBC_SHA
```

There is no known mitigation other than disabling the use of DHE and ECDHE cipher suites.

## Notice 28: Jetty HTTP/2 CPU exhaustion {#notice-28}

### Publication date

September 9, 2025

### Products affected

- Camunda Optimize

### Impact

Optimize was affected by [CVE-2025-5115](https://nvd.nist.gov/vuln/detail/CVE-2025-5115), which allows a remote attacker to repeatedly send malformed HTTP/2 frames that exhaust a Jetty server’s CPU and memory, causing a denial-of-service.

### How to determine if the installation is affected

You are using:

- Optimize 8.7.0 - 8.7.8 or 8.6.0 - 8.6.15

### Solution

Camunda has provided the following releases which contain the fix:

- Optimize 8.7.9, 8.6.16

## Notice 27: SMTP injection in Optimize {#notice-27}

### Publication date

August 27, 2025

### Products affected

- Camunda Optimize

### Impact

Optimize's email functionality was affected by [CVE-2025-7962](https://nvd.nist.gov/vuln/detail/CVE-2025-7962), which allowed for SMTP injection by providing forged email recipient addresses that could lead to malicious content being sent to arbitrary recipients.

### How to determine if the installation is affected

You are using:

- Optimize 8.7.0 - 8.7.7 or 8.6.0 - 8.6.14

### Solution

Camunda has provided the following releases which contain the fix:

- Optimize 8.7.8, 8.6.15

## Notice 26: Nested JWT JSON DoS {#notice-26}

### Publication date

August 27, 2025

### Products affected

- Camunda Optimize

### Impact

Optimize was affected by [CVE-2025-53864](https://nvd.nist.gov/vuln/detail/CVE-2025-53864) which allows a remote attacker to cause a denial of service via a deeply nested JSON object supplied in a JWT claim set, because of uncontrolled recursion.

### How to determine if the installation is affected

You are using:

- Optimize 8.7.0 - 8.7.7 or 8.6.0 - 8.6.14

### Solution

Camunda has provided the following releases which contain the fix:

- Optimize 8.7.8, 8.6.15

## Notice 25: Tomcat MadeYouReset in Zeebe, Operate, Tasklist, and Optimize {#notice-25}

### Publication date

August 27, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate
- Camunda Optimize

### Impact

The embedded Apache Tomcat was affected by [CVE-2025-48989](https://nvd.nist.gov/vuln/detail/CVE-2025-48989) which made Tomcat vulnerable to the MadeYouReset attack.

### How to determine if the installation is affected

You are using:

- Tasklist 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24 or 8.5.0 - 8.5.20
- Zeebe 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24
- Operate 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24 or 8.5.0 - 8.5.18
- Optimize 8.7.0 - 8.7.7 or 8.6.0 - 8.6.14

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist 8.7.11, 8.6.25, 8.5.21
- Zeebe 8.7.11, 8.6.25
- Operate 8.7.11, 8.6.25, 8.5.19
- Optimize 8.7.8, 8.6.15

## Notice 24: Netty HTTP/2 frame DoS {#notice-24}

### Publication date

August 27, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate
- Camunda Management Identity
- Camunda Optimize

### Impact

The embedded Netty was affected by [CVE-2025-55163](https://nvd.nist.gov/vuln/detail/CVE-2025-55163) which allows malformed HTTP/2 control frames usage that results in resource exhaustion and distributed denial of service.

### How to determine if the installation is affected

You are using:

- Tasklist 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24 or 8.5.0 - 8.5.20
- Zeebe 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24 or 8.5.0 - 8.5.22
- Operate 8.7.0 - 8.7.10 or 8.6.0 - 8.6.24 or 8.5.0 - 8.5.18
- Management Identity 8.7.0 - 8.7.5 or 8.6.0 - 8.6.18 or 8.5.0 - 8.5.19
- Optimize 8.7.0 - 8.7.7 or 8.6.0 - 8.6.14

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist 8.7.11, 8.6.25, 8.5.21
- Zeebe 8.7.11, 8.6.25, 8.5.23
- Operate 8.7.11, 8.6.25, 8.5.19
- Management Identity 8.7.6, 8.6.19, 8.5.20
- Optimize 8.7.8, 8.6.15

## Notice 23: Tomcat resource exhaustion {#notice-23}

### Publication date

July 31, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate
- Camunda Management Identity
- Camunda Optimize

### Impact

The embedded Spring Boot Tomcat was affected by [CVE-2025-53506](https://nvd.nist.gov/vuln/detail/CVE-2025-53506) which allowed for uncontrolled resource consumption that could be used to exhaust system resources in a potential DoS (denial of service) attack.

### How to determine if the installation is affected

You are using:

- Tasklist 8.7.0 - 8.7.8 or 8.6.0 - 8.6.22 or 8.5.0 - 8.5.18
- Zeebe 8.7.0 - 8.7.8 or 8.6.0 - 8.6.22
- Operate 8.7.0 - 8.7.8 or 8.6.0 - 8.6.22 or 8.5.0 - 8.5.16
- Management Identity 8.7.0 - 8.7.4 or 8.6.0 - 8.6.17 or 8.5.0 - 8.5.18
- Optimize 8.7.0 - 8.7.6 or 8.6.0 - 8.6.12

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist 8.7.9, 8.6.23, 8.5.19
- Zeebe 8.7.9, 8.6.23
- Operate 8.7.9, 8.6.23, 8.5.17
- Management Identity 8.7.5, 8.6.18, 8.5.19
- Optimize 8.7.7, 8.6.13

## Notice 22: Multipart upload DoS {#notice-22}

### Publication date

July 31, 2025

### Products affected

- Camunda Tasklist
- Camunda Zeebe
- Camunda Operate

### Impact

Part of our RESTful API that supported multipart file uploads was affected by [CVE-2025-52520](https://nvd.nist.gov/vuln/detail/CVE-2025-52520), which could lead to potential DoS (denial of service) attacks.

### How to determine if the installation is affected

You are using:

- Tasklist 8.6.0 - 8.6.22 or 8.7.0 - 8.7.8
- Zeebe 8.6.0 - 8.6.22 or 8.7.0 - 8.7.8
- Operate 8.6.0 - 8.6.22 or 8.7.0 - 8.7.8

### Solution

Camunda has provided the following releases which contain the fix:

- Tasklist 8.6.22
- Tasklist 8.7.9
- Zeebe 8.6.23
- Zeebe 8.7.9
- Operate 8.6.23
- Operate 8.7.9

## Notice 21: PostgreSQL driver MITM in Web Modeler {#notice-21}

### Publication date

June 18, 2025

### Products affected

Camunda Web Modeler Self-Managed

### Impact

The version of `org.postgresql:postgresql` used by Camunda Web Modeler Self-Managed was affected by [CVE-2025-49146](https://nvd.nist.gov/vuln/detail/CVE-2025-49146) potentially allowing a man-in-the-middle attacker to intercept connections when the PostgreSQL JDBC driver was configured with channel binding set to required.

### How to determine if the installation is affected

You are using Camunda Web Modeler Self-Managed version 8.6.0 - 8.6.12, or 8.7.0 - 8.7.3.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Web Modeler Self-Managed 8.6.12
- Camunda Web Modeler Self-Managed 8.7.3

## Notice 20: JWT bypass in Optimize {#notice-20}

### Publication date

June 17, 2025

### Products affected

Camunda Optimize

### Impact

Camunda Optimize was affected by a vulnerability that allowed an attacker to gain improper access to Optimize data by using a modified JWT (JSON Web Token).

### How to determine if the installation is affected

You are using Camunda Optimize ≤ 8.6.9 or ≤ 8.7.2.

### Solution

Camunda has provided the following release which contains a fix:

- [Camunda Optimize 8.6.10](https://github.com/camunda/camunda/releases/tag/8.6.10-optimize)
- [Camunda Optimize 8.7.3](https://github.com/camunda/camunda/releases/tag/8.7.3-optimize)

## Notice 19: Node.js remote crash {#notice-19}

### Publication date

May 21, 2025

### Products affected

Camunda Web Modeler

### Impact

The version of `nodejs` used by Camunda Web Modeler was affected by [CVE-2025-23166](https://nvd.nist.gov/vuln/detail/CVE-2025-23166) potentially allowing an adversary to remotely crash the Node.js runtime.

### How to determine if the installation is affected

You are using Camunda Web Modeler Self-Managed version ≤ 8.4.17, ≤ 8.5.18, ≤ 8.6.10, or ≤ 8.7.1.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Web Modeler Self-Managed 8.4.18
- Camunda Web Modeler Self-Managed 8.5.19
- Camunda Web Modeler Self-Managed 8.6.11
- Camunda Web Modeler Self-Managed 8.7.2

The fix was deployed to Web Modeler SaaS on May 19, 2025, 15:10 CET.

## Notice 18: JWT bypass in Optimize {#notice-18}

### Publication date

April 8, 2025

### Products affected

Camunda Optimize

### Impact

Camunda Optimize was affected by a vulnerability that allowed an attacker to modify a JWT (JSON Web Token) so that they would be given improper access to Optimize.

### How to determine if the installation is affected

You are using Camunda Optimize ≤ 8.4.15, ≤ 8.5.12, ≤ 8.6.6, ≤ 8.7.0, ≤ 3.11.20, ≤ 3.12.15, ≤ 3.13.12, ≤ 3.14.3, ≤ 3.15.1.

### Solution

Camunda has provided the following release which contains a fix:

- Camunda Optimize 8.4.16, 8.5.13, 8.6.7, 8.7.0, 3.12.16, 3.13.13, 3.14.4, 3.15.2

## Notice 17: Protobuf StackOverflow DoS {#notice-17}

### Publication date

April 8, 2025

### Products affected

Camunda Zeebe

### Impact

When parsing unknown fields in the Protobuf Java Lite and Full library, a maliciously crafted message can cause a StackOverflow error and lead to a
program crash.

- As Zeebe makes extensive use of Protobuf, this could lead to denial-of-service (DoS) issues on the server side.
- This issue allows an attacker to send specific payloads that will always result in `StackOverflowException`. This could lead to Zeebe Gateway performance issues and affect system availability.
- Although the Zeebe Gateway will not crash, it will spend more time working on these requests. An attacker could use this opportunity to slow it down and make it unusable by sending a large number of requests within a short time frame.

No data is leaked, lost, or corrupted. This issue only affects application availability.

[Learn more about this CVE at the GitHub Advisory Database](https://github.com/advisories/GHSA-735f-pc8j-v9w8).

### How to determine if the installation is affected

You are using Camunda Zeebe 8.6.11.

### Solution

Camunda has provided the following release which contains a fix:

- [Camunda Zeebe 8.6.13](https://github.com/camunda/camunda/releases/tag/8.6.13)

## Notice 16: Crafted packets crash Zeebe Gateway {#notice-16}

### Publication date

March 14, 2025

### Products affected

Camunda Zeebe

### Impact

Some Camunda Zeebe versions were affected by a vulnerability that allowed a malicious attacker to craft network packets that could crash the Zeebe Gateway.

### How to determine if the installation is affected

You are using Camunda Zeebe 8.6.0 - 8.6.11

### Solution

Camunda has provided the following release which contains a fix:

- [Camunda Zeebe 8.6.12](https://github.com/camunda/camunda/releases/tag/8.6.12)

## Notice 15: Script execution via crafted URLs in Optimize {#notice-15}

### Publication date

March 11, 2025

### Products affected

Camunda Optimize

### Impact

Some Camunda Optimize versions were affected by a vulnerability that allowed a malicious attacker to craft Camunda URLs that could execute JavaScript code.

### How to determine if the installation is affected

You are using Camunda Optimize ≤ 8.6.5.

### Solution

Camunda has provided the following release which contains a fix:

- [Camunda Optimize 8.6.6](https://github.com/camunda/camunda/releases/tag/8.6.6-optimize)

## Notice 14: koa ReDoS {#notice-14}

### Publication date

March 11, 2025

### Products affected

Camunda Web Modeler

### Impact

The version of `koa` used by Camunda Web Modeler was affected by the following vulnerability:

- https://nvd.nist.gov/vuln/detail/CVE-2025-25200

### How to determine if the installation is affected

You are using Camunda Web Modeler Self-Managed version ≤ 8.3.16, ≤ 8.4.14, ≤ 8.5.15, or ≤ 8.6.7.

### Solution

Camunda has provided the following releases which contain the fix:

- Camunda Web Modeler Self-Managed 8.3.17
- Camunda Web Modeler Self-Managed 8.4.15
- Camunda Web Modeler Self-Managed 8.5.16
- Camunda Web Modeler Self-Managed 8.6.8

The fix was deployed to Web Modeler SaaS on February 14, 2025, 08:50 CET.

## Notice 13: Tomcat DoS in Identity {#notice-13}

### Publication date

July 18, 2024

### Products affected

Camunda Management Identity

### Impact

The version of `Apache Tomcat` used by Camunda Management Identity was affected by the following vulnerability:

- https://nvd.nist.gov/vuln/detail/CVE-2024-34750

### How to determine if the installation is affected

You are using Camunda Management Identity version 8.5.3 or previous.

### Solution

Camunda has provided the following release which contains a fix:

- Camunda Management Identity 8.5.4

## Notice 12: libwebp overflow in Desktop Modeler {#notice-12}

### Publication date

October 3, 2023

### Products affected

Camunda Desktop Modeler

### Impact

The version of `libwebp` shipped with Camunda Desktop Modeler was affected by the following vulnerability:

- https://nvd.nist.gov/vuln/detail/CVE-2023-4863

### How to determine if the installation is affected

You are using Camunda Desktop Modeler version 5.15.1 or previous.

### Solution

Camunda has provided the following release which contains a fix:

- [Camunda Desktop Modeler 5.15.2](https://downloads.camunda.cloud/release/camunda-modeler/5.15.2/)

## Notice 11: Unauthenticated Tasklist API access {#notice-11}

### Publication date

April 17, 2023

### Products affected

Tasklist

### Impact

The Tasklist REST API functionality of Tasklist 8.2.0 and 8.2.1 allows unauthenticated access to the following methods/URLs:

- GET /v1/tasks/\{taskId}
- POST /v1/tasks/search
- POST /v1/tasks/\{taskId}/variables/search
- POST /v1/forms/\{formId}
- POST /v1/variables/\{variableId}

Find more information about the methods in our [Tasklist REST API documentation](/versioned_docs/version-8.9/apis-tools/tasklist-api-rest/tasklist-api-rest-overview.md).

Therefore, if you use Tasklist 8.2.0 or 8.2.1, and if you have sensible data stored in process variables (accessed by user tasks), this data could have been accessed by users knowing the endpoint of the Tasklist instance without authentication.

### How to determine if the installation is affected

You are using Tasklist version 8.2.0 or 8.2.1.

### Solution

Camunda has provided the following releases which contain a fix

- [Tasklist 8.2.2](https://github.com/camunda/camunda-platform/releases/tag/8.2.2)

## Notice 10: OpenSSL flaws in Tasklist image {#notice-10}

### Publication date

November 10, 2022

### Products affected

Tasklist

### Impact

The Tasklist Docker image contain an OpenSSL version 3.0.2 for which the following CVEs have been published:

- https://nvd.nist.gov/vuln/detail/CVE-2022-3602
- https://nvd.nist.gov/vuln/detail/CVE-2022-3786

At this point, Camunda is not aware of any specific attack vector in Tasklist allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are Tasklist version (8.0.3 ≥ version ≤ 8.0.7) or ≤ 8.1.2

### Solution

Camunda has provided the following releases which contain a fix

- [Tasklist 8.1.3](https://github.com/camunda/camunda-platform/releases/tag/8.1.3)
- [Tasklist 8.0.8](https://github.com/camunda/camunda-platform/releases/tag/8.0.8)

## Notice 9: Spring4Shell {#notice-9}

### Publication date

April 11, 2022

### Products affected

Zeebe, Operate, Tasklist, IAM

### Impact

Zeebe, Operate, Tasklist and IAM are using the Spring framework for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2022-22965

At this point, Camunda is not aware of any specific attack vector in Zeebe, Operate, Tasklist or IAM allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using Zeebe, Operate or Tasklist version ≤ 1.2.11 or ≤ 1.3.6

### Solution

Camunda has provided the following releases which contain a fix

- [Zeebe, Operate and Tasklist 1.3.7](https://github.com/camunda-cloud/zeebe/releases/tag/1.3.7)
- [Zeebe, Operate and Tasklist 1.2.12](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.12)

## Notice 8: Log4j JDBC Appender RCE in Zeebe, Operate, Tasklist {#notice-8}

### Publication date

December 31, 2021

### Products affected

Zeebe, Operate, Tasklist

### Impact

Zeebe, Operate and Tasklist bundle log4j-core for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-44832.
At this point, Camunda is not aware of any specific attack vector in Zeebe, Operate or Tasklist allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using Zeebe, Operate or Tasklist version ≤ 1.2.8 or ≤ 1.1.9

### Solution

Camunda has provided the following releases which contain a fix

- [Zeebe, Operate and Tasklist 1.2.9](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.9)
- [Zeebe, Operate and Tasklist 1.1.10](https://github.com/camunda-cloud/zeebe/releases/tag/1.1.10)

## Notice 7: Log4j JDBC Appender RCE, IAM not affected {#notice-7}

### Publication date

December 31, 2021

### Products affected

IAM

### Impact

IAM bundles log4j libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-44832.
Specifically, IAM bundles log4j-api and log4j-to-slf4j. However, IAM does not bundle the log4j-core library which contains the vulnerability referred to by the CVE. As a result, Camunda does not consider IAM to be affected by the vulnerability. Still, Camunda recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using IAM version ≤ 1.2.8

### Solution

Camunda has provided the following releases which contain a fix

- [IAM 1.2.9](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.9)

## Notice 6: Log4j recursion DoS in Zeebe, Operate, Tasklist {#notice-6}

### Publication date

December 22, 2021

### Products affected

Zeebe, Operate, Tasklist

### Impact

Zeebe, Operate and Tasklist bundle log4j-core for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-45105.
At this point, Camunda is not aware of any specific attack vector in Zeebe, Operate or Tasklist allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using Zeebe, Operate or Tasklist version ≤ 1.2.7 or ≤ 1.1.8

### Solution

Camunda has provided the following releases which contain a fix

- [Zeebe, Operate and Tasklist 1.2.8](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.8)
- [Zeebe, Operate and Tasklist 1.1.9](https://github.com/camunda-cloud/zeebe/releases/tag/1.1.9)

## Notice 5: Log4j recursion DoS, IAM not affected {#notice-5}

### Publication date

December 22, 2021

### Products affected

IAM

### Impact

IAM bundles log4j libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-45105.
Specifically, IAM bundles log4j-api and log4j-to-slf4j. However, IAM does not bundle the log4j-core library which contains the vulnerability referred to by the CVE. As a result, Camunda does not consider IAM to be affected by the vulnerability. Still, Camunda recommends applying fixes as mentioned in the Solution section below.

IAM bundles logback libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-42550.
At this point, Camunda is not aware of any specific attack vector in IAM allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using IAM version ≤ 1.2.7

### Solution

Camunda has provided the following releases which contain a fix

- [IAM 1.2.8](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.8)

## Notice 4: Log4j incomplete fix in Zeebe, Operate, Tasklist {#notice-4}

### Publication date

December 17, 2021

### Products affected

Zeebe, Operate, Tasklist

### Impact

Zeebe, Operate and Tasklist bundle log4j-core for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-45046.
At this point, Camunda is not aware of any specific attack vector in Zeebe, Operate or Tasklist allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using Zeebe, Operate or Tasklist version ≤ 1.2.6 or ≤ 1.1.7

### Solution

Camunda has provided the following releases which contain a fix

- [Zeebe, Operate and Tasklist 1.2.7](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.7)
- [Zeebe, Operate and Tasklist 1.1.8](https://github.com/camunda-cloud/zeebe/releases/tag/1.1.8)

## Notice 3: Log4j incomplete fix, IAM not affected {#notice-3}

### Publication date

December 17, 2021

### Products affected

IAM

### Impact

IAM bundles log4j libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-45046.
Specifically, IAM bundles log4j-api and log4j-to-slf4j. However, IAM does not bundle the log4j-core library which contains the vulnerability referred to by the CVE. As a result, Camunda does not consider IAM to be affected by the vulnerability. Still, Camunda recommends applying fixes as mentioned in the Solution section below.

IAM bundles logback libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-42550.
At this point, Camunda is not aware of any specific attack vector in IAM allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using IAM version ≤ 1.2.6

### Solution

Camunda has provided the following releases which contain a fix

- [IAM 1.2.7](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.7)

## Notice 2: Log4Shell in Zeebe, Operate, Tasklist {#notice-2}

### Publication date

December 14, 2021

### Products affected

Zeebe, Operate, Tasklist

### Impact

Zeebe, Operate and Tasklist bundle log4j-core for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-44228.
At this point, Camunda is not aware of any specific attack vector in Zeebe, Operate or Tasklist allowing attackers to exploit the vulnerability but recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using Zeebe, Operate or Tasklist version ≤ 1.2.5 or ≤ 1.1.6

### Solution

Camunda has provided the following releases which contain a fix

- [Zeebe, Operate and Tasklist 1.2.6](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.6)
- [Zeebe, Operate and Tasklist 1.1.7](https://github.com/camunda-cloud/zeebe/releases/tag/1.1.7)

Apply the patches mentioned above or set the JVM option `-Dlog4j2.formatMsgNoLookups=true`

## Notice 1: Log4Shell, IAM not affected {#notice-1}

### Publication date

December 14, 2021

### Products affected

IAM

### Impact

IAM bundles log4j libraries for which the following CVE has been published: https://nvd.nist.gov/vuln/detail/CVE-2021-44228.
Specifically, IAM bundles log4j-api and log4j-to-slf4j. However, IAM does not bundle the log4j-core library which contains the vulnerability referred to by the CVE. As a result, Camunda does not consider IAM to be affected by the vulnerability.

Still, Camunda recommends applying fixes as mentioned in the Solution section below.

### How to determine if the installation is affected

You are using IAM version ≤ 1.2.5

### Solution

Camunda has provided the following releases which contain a fix

- [IAM 1.2.6](https://github.com/camunda-cloud/zeebe/releases/tag/1.2.6)
