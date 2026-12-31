---
id: network-policies
sidebar_label: Network policies
title: Configure network policies
description: Enable opt-in Kubernetes NetworkPolicies for Camunda components in Self-Managed Helm deployments, and control Ingress, egress, and cross-namespace traffic.
---

:::note
This page describes the Camunda 8.11 Helm chart (`charts/camunda-platform-8.11`) as implemented in unmerged draft pull requests in the `camunda-platform-helm` repository. Values and behavior might change before release. The chart's enforcement tests ran on KIND with Calico. Behavior on GKE, on OpenShift, and with the real Camunda images is unverified.
:::

The Camunda 8.11 Helm chart can render one Kubernetes [`NetworkPolicy`](https://kubernetes.io/docs/concepts/services-networking/network-policies/) for each Camunda component, with Ingress rules, egress rules, or both. The feature is opt-in: with the default values, the chart renders no `NetworkPolicy`, and egress rules stay off until you set `global.networkPolicy.egress.enabled`.

For more detail, see the chart's [network policies guide](https://github.com/camunda/camunda-platform-helm/blob/main/docs/network-policies.md) in the `camunda-platform-helm` repository.

## Prerequisites

Kubernetes enforces a `NetworkPolicy` only when the cluster CNI plugin supports it, for example Calico or Cilium. On a cluster without an enforcing CNI, the chart still creates the policies, but they have no effect.

## Enable network policies

1. Set the main switch in your `values.yaml`:

   ```yaml
   global:
     networkPolicy:
       enabled: true
   ```

2. (Optional) Turn off the policy of a single component. Each component switch defaults to `true`:

   ```yaml
   connectors:
     networkPolicy:
       enabled: false
   ```

3. Apply the change with `helm upgrade`.

The following values control the feature:

| Value                                                 | Default     | Description                                                                                                                                                    |
| ----------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `global.networkPolicy.enabled`                        | `false`     | Main switch.                                                                                                                                                   |
| `global.networkPolicy.releaseNamespace`               | `component` | Rules for traffic inside the release namespace: `component` or `namespace`. See [Traffic inside the release namespace](#traffic-inside-the-release-namespace). |
| `global.networkPolicy.ingress.enabled`                | `true`      | Renders the Ingress rules when the main switch is on.                                                                                                          |
| `global.networkPolicy.ingress.allowedNamespaces`      | `[]`        | Namespaces allowed to reach the client ports of every component.                                                                                               |
| `global.networkPolicy.ingress.extraRules`             | `[]`        | `NetworkPolicyIngressRule` entries appended to every rendered policy. Rendered with `tpl`.                                                                     |
| `global.networkPolicy.egress.enabled`                 | `false`     | Adds egress rules to the rendered policies.                                                                                                                    |
| `global.networkPolicy.egress.allowDNS`                | `true`      | Allows egress to `kube-dns` in `kube-system` on port 53, over UDP and TCP.                                                                                     |
| `global.networkPolicy.egress.allowedNamespaces`       | `[]`        | Namespaces every component may send traffic to.                                                                                                                |
| `global.networkPolicy.egress.extraRules`              | `[]`        | `NetworkPolicyEgressRule` entries appended to every rendered policy. Rendered with `tpl`.                                                                      |
| `<component>.networkPolicy.enabled`                   | `true`      | Per-component switch.                                                                                                                                          |
| `<component>.networkPolicy.ingress.allowedNamespaces` | unset       | Replaces the global Ingress list for that component.                                                                                                           |
| `<component>.networkPolicy.egress.enabled`            | `true`      | Per-component egress switch.                                                                                                                                   |
| `<component>.networkPolicy.egress.allowedNamespaces`  | unset       | Replaces the global egress list for that component.                                                                                                            |
| `<component>.networkPolicy.egress.extraRules`         | `[]`        | `NetworkPolicyEgressRule` entries appended to that component only, after the global ones.                                                                      |

Replace `<component>` with `orchestration`, `connectors`, `identity`, `optimize`, `camundaHub.restapi`, or `camundaHub.websockets`.

A policy is rendered for a component only when the component itself is enabled. Each component has one policy. Its `policyTypes` includes `Ingress` when Ingress rules are on, and `Egress` when both `global.networkPolicy.egress.enabled` and the component's `networkPolicy.egress.enabled` are on. If both are off for a component, no policy is rendered for it.

## Policies the chart renders

Each policy selects the pods of one component. The ports of each component fall into three groups:

| Component              | Template                                              | Client ports                                                | Cluster ports                                 | Management ports        |
| ---------------------- | ----------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------- | ----------------------- |
| Orchestration Cluster  | `templates/orchestration/networkpolicy.yaml`          | `orchestration.service.httpPort` (8080), `grpcPort` (26500) | `commandPort` (26501), `internalPort` (26502) | `managementPort` (9600) |
| Connectors             | `templates/connectors/networkpolicy.yaml`             | `connectors.service.serverPort` (8080)                      |                                               |                         |
| Identity               | `templates/identity/networkpolicy.yaml`               | 8084                                                        |                                               | 8082                    |
| Optimize               | `templates/optimize/networkpolicy.yaml`               | 8090                                                        |                                               | 8092                    |
| Camunda Hub REST API   | `templates/web-modeler/networkpolicy-restapi.yaml`    | 8081                                                        |                                               | 8091                    |
| Camunda Hub WebSockets | `templates/web-modeler/networkpolicy-websockets.yaml` | 8060                                                        |                                               |                         |

The Optimize policy is also skipped when `global.noSecondaryStorage` is set.

### Traffic inside the release namespace

`global.networkPolicy.releaseNamespace` decides which pods of the release namespace reach which ports:

| Value                 | Ingress inside the release namespace                                                                                                                                                                                                                    | Egress inside the release namespace, when egress is on                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `component` (default) | Camunda pods of the release (labels `app.kubernetes.io/instance: <release>` and `app.kubernetes.io/part-of: camunda-platform`) reach the client ports. Only Orchestration pods reach the Orchestration cluster ports. No pod reaches a management port. | Each component reaches only the enabled components it calls, on their client ports. Orchestration also reaches its own pods on the cluster ports. See the table that follows. |
| `namespace`           | Any pod in the release namespace reaches every port in the previous table.                                                                                                                                                                              | Any pod in the release namespace, on any port.                                                                                                                                |

Any other value fails the render. Set `namespace` to keep the behavior where every pod of the release namespace reaches every port.

With `component` and egress on, a component reaches these components in the release namespace:

| Component              | Egress inside the release namespace                                                   |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Orchestration Cluster  | Orchestration pods on 26501 and 26502; Identity on 8084; Camunda Hub REST API on 8081 |
| Connectors             | Orchestration on 8080 and 26500; Identity on 8084                                     |
| Identity               | None                                                                                  |
| Optimize               | Identity on 8084                                                                      |
| Camunda Hub REST API   | Orchestration on 8080 and 26500; Identity on 8084; Camunda Hub WebSockets on 8060     |
| Camunda Hub WebSockets | None                                                                                  |

A rule is rendered only when the called component is enabled in the release. A database, search engine, or OIDC provider that runs in the release namespace isn't a component. If its endpoint is set in the values as a short host or `<service>.<release namespace>.svc`, the chart derives a rule to every pod of the release namespace on that port. See [Derived dependency rules](#derived-dependency-rules). Otherwise, allow it with an egress `allowedNamespaces` entry that names the release namespace, with a `podSelector` and `ports`, or with an `extraRules` entry.

#### Open a management port

With `component`, no pod reaches a management port until you allow it, including Prometheus in the release namespace. To let Prometheus scrape the Orchestration Cluster on port 9600:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      extraRules:
        - from:
            - podSelector:
                matchLabels:
                  app.kubernetes.io/name: prometheus
          ports:
            - protocol: TCP
              port: 9600
```

For Prometheus in another namespace, see [Monitoring](#monitoring). A non-Camunda pod of the release namespace that calls a client port, such as a test client, needs an `allowedNamespaces` entry that names the release namespace, with a `podSelector`:

```yaml
global:
  networkPolicy:
    ingress:
      allowedNamespaces:
        - name: "{{ .Release.Namespace }}"
          podSelector:
            matchLabels:
              app: my-client
```

## Ingress rules

Each policy selects the component's pods by their match labels. With Ingress on, the policy allows traffic from the release namespace as set by [`releaseNamespace`](#traffic-inside-the-release-namespace). Traffic from outside the namespace, such as an Ingress controller or Prometheus, is blocked unless you allow it with `allowedNamespaces` or `extraRules`.

The Ingress rules appear in this order:

1. The release namespace rules, as set by `releaseNamespace`.
2. One rule for each resolved `allowedNamespaces` entry.
3. The `global.networkPolicy.ingress.extraRules` entries.

Rules are additive, so the result is the union of all three.

### Allow traffic with extra rules

Use `extraRules` to write `NetworkPolicyIngressRule` entries yourself:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      extraRules:
        - from:
            - namespaceSelector:
                matchLabels:
                  kubernetes.io/metadata.name: ingress-nginx
          ports:
            - protocol: TCP
              port: 8080
```

:::warning
An `extraRules` entry without `ports` allows traffic on every port. Because each entry is appended to every rendered policy, it opens all ports of all components, including the cluster and management ports.
:::

## Allow other namespaces

With `allowedNamespaces`, you let pods in other namespaces reach a component without writing `NetworkPolicyIngressRule` entries by hand. Each entry renders one Ingress rule.

An allowed namespace reaches only the component client ports:

| Component              | Default client ports                                                              |
| ---------------------- | --------------------------------------------------------------------------------- |
| Orchestration Cluster  | `orchestration.service.httpPort` (8080), `orchestration.service.grpcPort` (26500) |
| Connectors             | `connectors.service.serverPort` (8080)                                            |
| Identity               | 8084                                                                              |
| Optimize               | 8090                                                                              |
| Camunda Hub REST API   | 8081                                                                              |
| Camunda Hub WebSockets | 8060                                                                              |

The cluster ports and the management ports aren't opened by default. To open one, set a `ports` list on the entry, or use an `extraRules` entry.

### Entry forms

Each entry is a string or an object:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      allowedNamespaces:
        # Namespace name, matched on kubernetes.io/metadata.name.
        - camunda-hub
        - "{{ .Release.Namespace }}-clients"
        # Object with name: same as a string, plus optional podSelector and ports.
        - name: monitoring
          podSelector:
            matchLabels:
              app.kubernetes.io/name: prometheus
          ports:
            - protocol: TCP
              port: 9600
        # Object with namespaceSelector: any namespace that carries the labels.
        - namespaceSelector:
            matchLabels:
              camunda.io/tenant-of: "{{ .Release.Namespace }}"
```

- Set exactly one of `name` or `namespaceSelector` on an object entry. The chart fails the render otherwise.
- An empty `namespaceSelector` fails the render, because it would match every namespace.
- An empty `ports` list, or a `ports` entry without `port`, fails the render.
- `podSelector` goes in the same peer as the namespace selector, so both must match.
- `ports` replaces the default client ports for that entry and is passed through as `NetworkPolicyPort` entries.
- Strings and object values are rendered with `tpl`, so you can use expressions such as `{{ .Release.Namespace }}`.

### Inherit or replace the global list

A component without `networkPolicy.ingress.allowedNamespaces` uses the global list. A component that sets the key, including to `[]`, replaces the global list for its own policy. The lists aren't merged. An empty list limits the component to the release namespace and the `extraRules`:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      allowedNamespaces:
        - camunda-hub
connectors:
  networkPolicy:
    ingress:
      allowedNamespaces: []
```

## Egress rules

Egress is off by default. When you set `global.networkPolicy.egress.enabled: true`, each policy allows only the following traffic:

1. The release namespace rules, as set by [`releaseNamespace`](#traffic-inside-the-release-namespace).
2. With `allowDNS`, the `kube-dns` pods (label `k8s-app: kube-dns`) in `kube-system` on port 53 over UDP and TCP. If your cluster DNS uses other labels or another namespace, set `allowDNS: false` and add your own rule. For an example, see [OpenShift DNS](#openshift-dns).
3. The rules derived from the dependency endpoints in the chart values. See [Derived dependency rules](#derived-dependency-rules). With `releaseNamespace: component`, a dependency inside the release namespace gets a rule to every pod of the release namespace on its port, which also reaches non-Camunda pods.
4. One rule for each resolved egress `allowedNamespaces` entry.
5. The `global.networkPolicy.egress.extraRules` entries, then the component `extraRules` entries.

All other egress is blocked.

### Derived dependency rules

The chart reads each dependency endpoint that you configure in the values, and adds an egress rule for it to the policy of each component that uses it:

| Dependency                | Values read                                                                                                                                                                                                                                       | Components                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Secondary storage         | `orchestration.data.secondaryStorage.elasticsearch.url`, `.opensearch.url`, or `.rdbms.url`, by `orchestration.data.secondaryStorage.type`. Without a URL, `optimize.database.elasticsearch.url.host` or `optimize.database.opensearch.url.host`. | Orchestration Cluster                                      |
| Optimize database         | `optimize.database.elasticsearch.url.{host,port}` or `optimize.database.opensearch.url.{host,port}`, when enabled.                                                                                                                                | Optimize                                                   |
| Identity database         | `identity.externalDatabase.{host,port}`, when `identity.externalDatabase.enabled` is `true`.                                                                                                                                                      | Identity                                                   |
| Camunda Hub database      | `camundaHub.restapi.externalDatabase.url`, or `.host` and `.port`.                                                                                                                                                                                | Camunda Hub REST API                                       |
| OIDC provider or Keycloak | `global.identity.auth.issuerBackendUrl`, or `global.identity.keycloak.url.{host,port}` without it, plus `global.identity.auth.tokenUrl` and `jwksUrl`, when `global.identity.auth.enabled` is `true`.                                             | Every component except Camunda Hub WebSockets              |
| Management Identity       | `global.identity.service.url`.                                                                                                                                                                                                                    | Every component except Identity and Camunda Hub WebSockets |

A URL without a port uses the default port of its scheme: http 80, https 443, PostgreSQL 5432, MySQL and MariaDB 3306, SQL Server 1433, and Oracle 1521. The host decides the rule:

| Host                                                                          | Rule                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A short name, such as `elasticsearch`, or `<service>.<release namespace>.svc` | With `releaseNamespace: component` and a known dependency port, a rule to every pod of the release namespace on that port. Without a port, none. With `releaseNamespace: namespace`, none: the release namespace rule covers it. |
| `<service>.<namespace>.svc` or `<service>.<namespace>.svc.cluster.local`      | A `namespaceSelector` on `kubernetes.io/metadata.name: <namespace>`, on the dependency port.                                                                                                                                     |
| An IPv4 address                                                               | An `ipBlock` of `<address>/32`, on the dependency port.                                                                                                                                                                          |
| Any other DNS name                                                            | No rule. The render fails unless an egress rule of the component covers the port.                                                                                                                                                |

A derived namespace rule opens the dependency port to every pod of that namespace. Rules are additive, so an `allowedNamespaces` entry with a `podSelector` for the same namespace doesn't narrow it.

:::warning
With `releaseNamespace: component`, a derived dependency inside the release namespace, set as a short host or `<service>.<release namespace>.svc`, adds an egress rule with an empty `podSelector` on that one port. The port is open to every pod of the release namespace, including pods that aren't Camunda components. Other rules can't narrow it, because rules are additive. The chart renders no such rule when the dependency has no port, or when the host is external, in another namespace, or an IP address. With `releaseNamespace: namespace`, the chart adds nothing, because the release namespace rule already allows it.
:::

The chart doesn't derive rules for endpoints that come from `env`, `configuration`, `extraConfiguration`, or secrets, or for the document store, backup store, or exporters. Add those through `extraRules` or `allowedNamespaces`.

When egress is on, a dependency is enabled without a host the chart can read, and no component sets egress `extraRules` or egress `allowedNamespaces`, `helm install` prints a warning. An example is `global.identity.auth.enabled` without an issuer backend URL.

#### External DNS names fail the render

A `NetworkPolicy` matches pods, namespaces, and CIDRs, not hostnames, and the addresses behind a hostname such as a managed database or an OIDC provider can change. The chart therefore fails closed. When a dependency host is an external DNS name, the render fails with an error that names the value, unless an egress `allowedNamespaces` entry or an egress `extraRules` entry of that component allows the dependency port. An entry without `ports` also counts, because it allows every port. The chart checks only the port. It doesn't check that the peer of the rule contains the host.

Use one of these fixes:

- Allow the addresses of the host with an `ipBlock` in `extraRules`:

  ```yaml
  global:
    networkPolicy:
      egress:
        extraRules:
          - to:
              - ipBlock:
                  cidr: 203.0.113.0/24
            ports:
              - protocol: TCP
                port: 443
  ```

- If the dependency runs in the cluster, allow its namespace with an egress `allowedNamespaces` entry. See [Allow egress to other namespaces](#allow-egress-to-other-namespaces).
- Turn egress off for the component, and enforce hostname-based egress with CNI-specific policy. See [Chart NetworkPolicies vs CNI-specific policies](#chart-networkpolicies-vs-cni-specific-policies):

  ```yaml
  orchestration:
    networkPolicy:
      egress:
        enabled: false
  ```

### Allow egress to other namespaces

Egress `allowedNamespaces` lists take the same entry forms as the Ingress lists and follow the same inherit-or-replace rule. Unlike Ingress, an egress entry has no default ports: an entry without `ports` allows every port in the selected namespace. Add a `ports` list to narrow it:

```yaml
global:
  networkPolicy:
    enabled: true
    egress:
      enabled: true
      allowedNamespaces:
        - camunda-hub
        - name: elastic-system
          ports:
            - protocol: TCP
              port: 9200
```

### Allow egress to an external address

The following example allows an external PostgreSQL database in `10.20.0.0/16` and an OIDC provider reached over HTTPS:

```yaml
global:
  networkPolicy:
    enabled: true
    egress:
      enabled: true
      extraRules:
        - to:
            - ipBlock:
                cidr: 10.20.0.0/16
          ports:
            - protocol: TCP
              port: 5432
        - to:
            - ipBlock:
                cidr: 203.0.113.0/24
          ports:
            - protocol: TCP
              port: 443
```

### Egress for Connectors

Outbound connectors call endpoints that are defined in process models, not in the chart values, so the chart can't derive them and a fixed list of destinations rarely holds. The Connectors policy gets only the derived OIDC and Identity rules, so every other outbound call is blocked once egress is on. Keep egress off for Connectors:

```yaml
connectors:
  networkPolicy:
    egress:
      enabled: false
```

Alternatively, allow the destinations by name with CNI-specific policy, as described in [Chart NetworkPolicies vs CNI-specific policies](#chart-networkpolicies-vs-cni-specific-policies), or allow HTTPS to any address and keep the rest blocked:

```yaml
connectors:
  networkPolicy:
    egress:
      extraRules:
        - to:
            - ipBlock:
                cidr: 0.0.0.0/0
          ports:
            - protocol: TCP
              port: 443
```

## Configure split-namespace layouts

### Camunda Hub and Orchestration Cluster in different namespaces

When Camunda Hub and the Orchestration Cluster run as separate releases in different namespaces, the receiving release must allow the calling namespace. On the Orchestration Cluster release:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      allowedNamespaces:
        - camunda-hub
```

The Camunda Hub components then reach the Orchestration Cluster on ports 8080 and 26500 only.

With egress on, the Camunda Hub release also needs the egress half of the pair. The Orchestration Cluster release needs it for any call back into the Camunda Hub namespace. On the Camunda Hub release:

```yaml
global:
  networkPolicy:
    enabled: true
    egress:
      enabled: true
      allowedNamespaces:
        - name: camunda-orchestration
          ports:
            - protocol: TCP
              port: 8080
            - protocol: TCP
              port: 26500
```

Without `ports`, the egress entry allows every port in that namespace. The Orchestration Cluster Ingress policy still limits Camunda Hub to ports 8080 and 26500.

### Connectors in another namespace

A Connectors release in `camunda-connectors` that calls an Orchestration Cluster in `camunda` needs both directions. On the Orchestration Cluster release, allow the Ingress half, plus the egress half if Connectors exposes inbound webhooks that the cluster calls:

```yaml
orchestration:
  networkPolicy:
    ingress:
      allowedNamespaces: [camunda-connectors]
    egress:
      allowedNamespaces: [camunda-connectors]
```

On the Connectors release, typically with `orchestration.enabled: false`:

```yaml
global:
  networkPolicy:
    enabled: true
    ingress:
      allowedNamespaces: [camunda]
    egress:
      enabled: true
      allowedNamespaces:
        - name: camunda
          ports:
            - protocol: TCP
              port: 8080
            - protocol: TCP
              port: 26500
```

### Ingress controller

Allow the namespace of your Ingress controller:

```yaml
global:
  networkPolicy:
    ingress:
      allowedNamespaces: [ingress-nginx]
```

### Monitoring

Prometheus scrapes the management port, which isn't a client port. Allow it explicitly on the component that is scraped:

```yaml
orchestration:
  networkPolicy:
    ingress:
      allowedNamespaces:
        - name: monitoring
          podSelector:
            matchLabels:
              app.kubernetes.io/name: prometheus
          ports:
            - protocol: TCP
              port: 9600
```

Setting the component list replaces the global one, so repeat any global entries that the Orchestration Cluster still needs.

### Tenant namespaces

Label each namespace that belongs to a release, and select it by label. Labeling or unlabeling a namespace takes effect without a `helm upgrade`:

```yaml
global:
  networkPolicy:
    ingress:
      allowedNamespaces:
        - namespaceSelector:
            matchLabels:
              camunda.io/tenant-of: "{{ .Release.Namespace }}"
```

```bash
kubectl label namespace tenant-a camunda.io/tenant-of=camunda
```

### Database or Elasticsearch in its own namespace

Reach an in-cluster datastore, such as an Elastic Cloud on Kubernetes (ECK) Elasticsearch cluster or a CloudNativePG PostgreSQL cluster, through egress `allowedNamespaces`. Narrow each entry to the datastore pods and port:

```yaml
global:
  networkPolicy:
    egress:
      allowedNamespaces:
        - name: elastic-system
          podSelector:
            matchLabels:
              elasticsearch.k8s.elastic.co/cluster-name: camunda
          ports:
            - protocol: TCP
              port: 9200
        - name: cnpg-system
          podSelector:
            matchLabels:
              cnpg.io/cluster: camunda-db
          ports:
            - protocol: TCP
              port: 5432
```

If the datastore namespace has its own Ingress policies, it must also allow the Camunda namespace. A managed service outside the cluster has no namespace: add it with an `ipBlock` in `global.networkPolicy.egress.extraRules`.

### Upgrade order

When one release starts calling another, upgrade the receiving release first, so its Ingress policy allows the caller before the caller sends traffic. Turn egress on last, on the calling release. If the two releases are separate Argo CD Applications, sync waves don't order them, so expect brief denials until both have synced.

### Migrate Ingress `extraRules` to `allowedNamespaces`

An Ingress rule that selects a namespace by name:

```yaml
global:
  networkPolicy:
    ingress:
      extraRules:
        - from:
            - namespaceSelector:
                matchLabels:
                  kubernetes.io/metadata.name: camunda-hub
```

becomes:

```yaml
global:
  networkPolicy:
    ingress:
      allowedNamespaces:
        - camunda-hub
```

The `extraRules` form without `ports` opens every port to that namespace. The `allowedNamespaces` form opens only the client ports. Add a `ports` list to the entry if the old rule relied on another port, and remove the `extraRules` entry in the same upgrade.

### Turn on egress for an existing deployment

Egress is off by default, so an upgrade doesn't change existing Ingress-only policies. To turn egress on, first render the chart with egress on: the chart derives in-cluster and IP dependencies, and the render fails for each external hostname. Add those hostnames as `extraRules` or egress `allowedNamespaces`, together with the dependencies the chart doesn't read, and then set `global.networkPolicy.egress.enabled: true`. The policies keep their names and are updated in place. `helm rollback` to a revision without egress removes the egress rules again.

## What is and isn't isolated

The policies select only the pods of the components listed in [Policies the chart renders](#policies-the-chart-renders), so the isolation boundary is those pods.

With `global.networkPolicy.releaseNamespace: component` (default):

| Isolated                                                                                                                                                        | Not isolated                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Orchestration command (26501) and internal (26502) ports: only Orchestration pods reach them.                                                                   | Client ports from any Camunda pod of the release: every Camunda component reaches the client ports of every other one, not only of the components it calls.                                                                                     |
| Management ports (9600, 8082, 8092, 8091): no pod reaches them unless an `extraRules` or `allowedNamespaces` entry allows it.                                   | Pods that carry the `app.kubernetes.io/instance: <release>` and `app.kubernetes.io/part-of: camunda-platform` labels without being Camunda components.                                                                                          |
| Non-Camunda pods of the release namespace: they reach no component port unless you allow them.                                                                  | Pods the chart doesn't render a policy for, such as companion charts, a database, or Keycloak in the release namespace: no policy selects them.                                                                                                 |
| Ingress from outside the release namespace, beyond `allowedNamespaces` and `extraRules`.                                                                        | Components with `networkPolicy.enabled: false`, and egress for components with `networkPolicy.egress.enabled: false`.                                                                                                                           |
| With egress on, each component reaches only the components and client ports it calls, DNS, and the egress derived rules, `allowedNamespaces`, and `extraRules`. | With egress on, a derived dependency inside the release namespace (short host or `<service>.<release namespace>.svc`): its one port is open to every pod of the release namespace, including non-Camunda pods, and other rules can't narrow it. |
|                                                                                                                                                                 | Host-network pods and node traffic: most CNIs always allow kubelet probes from the node.                                                                                                                                                        |
|                                                                                                                                                                 | Layer-7 traffic: a rule allows a port, not a path, method, or hostname.                                                                                                                                                                         |

The management ports that `component` leaves closed, also to pods of the release namespace such as a Prometheus or a probe, are:

| Component             | Closed management port                        |
| --------------------- | --------------------------------------------- |
| Orchestration Cluster | `orchestration.service.managementPort` (9600) |
| Identity              | 8082                                          |
| Optimize              | 8092                                          |
| Camunda Hub REST API  | 8091                                          |

Connectors serve management on `connectors.service.serverPort` (8080), which is a client port, so no Connectors port is closed. To open a management port, add an `allowedNamespaces` entry with `ports`, which also accepts the release namespace, or an `extraRules` entry. See [Open a management port](#open-a-management-port).

With `global.networkPolicy.releaseNamespace: namespace`, traffic between pods in the release namespace isn't isolated. Every pod in the namespace reaches every component port, including the Orchestration ports 26501, 26502, and 9600, and with egress on, every component reaches every pod of the namespace on any port. Ingress from outside the namespace and egress outside it are isolated as described earlier.

The chart doesn't render a default-deny policy for the namespace. To isolate pods the chart doesn't select, add a default-deny policy yourself.

Also not isolated:

- With the default values, nothing. The chart renders no `NetworkPolicy`.
- Egress, unless `global.networkPolicy.egress.enabled` is `true`.
- Ingress, if you set `global.networkPolicy.ingress.enabled` to `false`. A policy is then rendered only if egress is on.
- Clusters whose CNI doesn't enforce `NetworkPolicy`.

## Test coverage of the chart policies

The chart's enforcement runner (`scripts/networkpolicy-enforcement`) ran on KIND with Calico, with busybox stand-in images instead of the Camunda images. It reads the combined chart branch, where `values-slim.yaml` sets `releaseNamespace: namespace` for every step except one:

| Steps  | Mode        | What they cover                                                                                                                                                                                                      |
| ------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1–S15 | `namespace` | Ingress, egress, `extraRules`, `allowedNamespaces`, the namespace label, split releases, and rollback.                                                                                                               |
| S16    | `namespace` | The derived egress rule for an Elasticsearch URL in another namespace opens that namespace on port 9200 only.                                                                                                        |
| S18    | `component` | A non-Camunda pod of the release namespace reaches the Orchestration client ports only through an `allowedNamespaces` entry, and not 9600, 26501, or 26502. Connectors reach Orchestration on its client ports only. |

No step probes a derived dependency inside the release namespace with `releaseNamespace: component`, so the rule in [Derived dependency rules](#derived-dependency-rules) is covered by chart unit tests only. S17 isn't part of this branch, and S18 is newer than the recorded S1–S15 evidence. Tests with the real Camunda images, on GKE, and on a live OpenShift cluster haven't been run, and their behavior is unverified.

## Chart NetworkPolicies vs CNI-specific policies

The chart renders standard Kubernetes `NetworkPolicy` resources. CNI plugins such as Cilium and Calico add their own policy resources, such as `CiliumNetworkPolicy`, `CiliumClusterwideNetworkPolicy`, and the Calico `NetworkPolicy` and `GlobalNetworkPolicy`. Choose by what you need to express.

### When the chart's policies suffice

Use the chart's policies when you need a portable baseline that works on any CNI that enforces `NetworkPolicy`:

- Ingress isolation by component and port, inside and outside the release namespace.
- Egress limited to the release namespace, DNS, in-cluster namespaces, IP ranges, and the dependencies the chart derives.
- A policy that ships and upgrades with the Helm release and that you don't have to write per cluster.

### When to use Cilium or Calico resources

Use the CNI's own resources when you need something the `NetworkPolicy` API can't express:

- **Egress by DNS name (FQDN)**, for example a managed database or an OIDC provider. Cilium `toFQDNs` and Calico DNS policy rules, which require Calico Enterprise or Calico Cloud, match names instead of IP addresses.
- **Layer-7 rules**, such as HTTP paths and methods. A `NetworkPolicy` allows a port only.
- **Explicit deny rules.** A `NetworkPolicy` can only allow.
- **Cluster-wide baselines or tiers**, such as a default-deny for every namespace, or rules that an application team can't override.

### How the two combine

- Kubernetes `NetworkPolicy` rules are additive: a pod can receive and send the union of everything that any policy selecting it allows. The chart's policies never narrow what a CNI-specific policy allows, and an additional `NetworkPolicy` only widens the chart's policies.
- How CNI-specific policies combine with Kubernetes `NetworkPolicy` resources, for example how an explicit deny or a tier order is evaluated against the chart's allow rules, depends on the CNI. Check the documentation of your CNI.
- For a component whose external dependencies you enforce with CNI policy, set `<component>.networkPolicy.egress.enabled: false`. The chart then neither blocks that traffic nor fails the render for external DNS names. The component keeps its Ingress policy.

## OpenShift DNS

The chart's `allowDNS` rule allows only the `kube-dns` pods with the label `k8s-app: kube-dns` in `kube-system`, on port 53. OpenShift runs DNS in the `openshift-dns` namespace, and the DNS pods listen on port 5353 behind a Service on port 53. A `NetworkPolicy` matches the pod port, so with `egress.enabled: true` and the default `allowDNS`, lookups to OpenShift DNS are blocked.

Turn off the chart's DNS rule and allow `openshift-dns` on port 5353, over UDP and TCP, with an egress `allowedNamespaces` entry:

```yaml
global:
  networkPolicy:
    enabled: true
    egress:
      enabled: true
      allowDNS: false
      allowedNamespaces:
        - name: openshift-dns
          podSelector:
            matchLabels:
              dns.operator.openshift.io/daemonset-dns: default
          ports:
            - protocol: UDP
              port: 5353
            - protocol: TCP
              port: 5353
```

This needs no `extraRules` entry. With `allowDNS: false`, the `kube-dns` pods are blocked.

:::note
The chart's OpenShift test scenario ran on KIND with Calico, with a namespace and a CoreDNS pod that model `openshift-dns`. It used the namespace name `<namespace>-dns` instead of `openshift-dns`. No live OpenShift cluster was used, so the recipe is unverified on OpenShift. The `openshift-dns` name matches because OpenShift 4.x sets the `kubernetes.io/metadata.name` label on namespaces, but this wasn't run.
:::
