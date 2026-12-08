---
id: network-policies
sidebar_label: Network policies
title: Configure network policies
description: Enable opt-in Kubernetes NetworkPolicies for Camunda components in Self-Managed Helm deployments, and control ingress, egress, and cross-namespace traffic.
---

:::note
This page describes the Camunda 8.11 Helm chart (`charts/camunda-platform-8.11`) as implemented in unmerged draft work in the `camunda-platform-helm` repository. Values and behavior might change before release. Statements that could not be confirmed from the chart files are marked as unverified.
:::

The Camunda 8.11 Helm chart can render one Kubernetes [`NetworkPolicy`](https://kubernetes.io/docs/concepts/services-networking/network-policies/) for each Camunda component, with ingress rules, egress rules, or both. The feature is opt-in: with the default values, the chart renders no `NetworkPolicy`, and egress rules stay off until you set `global.networkPolicy.egress.enabled`.

For more detail, see the chart's [network policies guide](https://github.com/camunda/camunda-platform-helm/blob/main/docs/network-policies.md) in the `camunda-platform-helm` repository.

## Prerequisites

Kubernetes enforces a `NetworkPolicy` only when the cluster CNI plugin supports it, for example Calico or Cilium. On a cluster without an enforcing CNI, the chart still creates the policies, but they have no effect.

## Enable network policies

1. Set the master switch in your `values.yaml`:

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

| Value                                                 | Default | Description                                                                                |
| ----------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------ |
| `global.networkPolicy.enabled`                        | `false` | Master switch.                                                                             |
| `global.networkPolicy.ingress.enabled`                | `true`  | Renders the ingress rules when the master switch is on.                                    |
| `global.networkPolicy.ingress.allowedNamespaces`      | `[]`    | Namespaces allowed to reach the client ports of every component.                           |
| `global.networkPolicy.ingress.extraRules`             | `[]`    | `NetworkPolicyIngressRule` entries appended to every rendered policy. Rendered with `tpl`. |
| `global.networkPolicy.egress.enabled`                 | `false` | Adds egress rules to the rendered policies.                                                |
| `global.networkPolicy.egress.allowDNS`                | `true`  | Allows egress to `kube-dns` in `kube-system` on port 53, over UDP and TCP.                 |
| `global.networkPolicy.egress.allowedNamespaces`       | `[]`    | Namespaces every component may send traffic to.                                            |
| `global.networkPolicy.egress.extraRules`              | `[]`    | `NetworkPolicyEgressRule` entries appended to every rendered policy. Rendered with `tpl`.  |
| `<component>.networkPolicy.enabled`                   | `true`  | Per-component switch.                                                                      |
| `<component>.networkPolicy.ingress.allowedNamespaces` | unset   | Replaces the global ingress list for that component.                                       |
| `<component>.networkPolicy.egress.enabled`            | `true`  | Per-component egress switch.                                                               |
| `<component>.networkPolicy.egress.allowedNamespaces`  | unset   | Replaces the global egress list for that component.                                        |
| `<component>.networkPolicy.egress.extraRules`         | `[]`    | `NetworkPolicyEgressRule` entries appended to that component only, after the global ones.  |

Replace `<component>` with `orchestration`, `connectors`, `identity`, `optimize`, `camundaHub.restapi`, or `camundaHub.websockets`.

A policy is rendered for a component only when the component itself is enabled. Each component has one policy. Its `policyTypes` includes `Ingress` when ingress rules are on, and `Egress` when both `global.networkPolicy.egress.enabled` and the component's `networkPolicy.egress.enabled` are on. If both are off for a component, no policy is rendered for it.

## Policies the chart renders

| Component              | Template                                              | Ports opened to the release namespace                                                             |
| ---------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Orchestration Cluster  | `templates/orchestration/networkpolicy.yaml`          | `orchestration.service.httpPort`, `commandPort`, `internalPort`, `managementPort`, and `grpcPort` |
| Connectors             | `templates/connectors/networkpolicy.yaml`             | `connectors.service.serverPort`                                                                   |
| Identity               | `templates/identity/networkpolicy.yaml`               | 8084, 8082                                                                                        |
| Optimize               | `templates/optimize/networkpolicy.yaml`               | 8090, 8092                                                                                        |
| Camunda Hub REST API   | `templates/web-modeler/networkpolicy-restapi.yaml`    | 8081, 8091                                                                                        |
| Camunda Hub WebSockets | `templates/web-modeler/networkpolicy-websockets.yaml` | 8060                                                                                              |

The Optimize policy is also skipped when `global.noSecondaryStorage` is set.

## Ingress rules

Each policy selects the component's pods by their match labels. With ingress on, the policy allows traffic from any pod in the release namespace on the ports in the previous table. Traffic from outside the namespace, such as an ingress controller or Prometheus, is blocked unless you allow it with `allowedNamespaces` or `extraRules`.

The ingress rules appear in this order:

1. Any pod in the release namespace.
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
An `extraRules` entry without `ports` allows traffic on every port. Because each entry is appended to every rendered policy, it opens all ports of all components, including the Orchestration Cluster command, internal, and management ports.
:::

## Allow other namespaces

With `allowedNamespaces`, you let pods in other namespaces reach a component without writing `NetworkPolicyIngressRule` entries by hand. Each entry renders one ingress rule.

An allowed namespace reaches only the component client ports:

| Component              | Default client ports                                                              |
| ---------------------- | --------------------------------------------------------------------------------- |
| Orchestration Cluster  | `orchestration.service.httpPort` (8080), `orchestration.service.grpcPort` (26500) |
| Connectors             | `connectors.service.serverPort` (8080)                                            |
| Identity               | 8084                                                                              |
| Optimize               | 8090                                                                              |
| Camunda Hub REST API   | 8081                                                                              |
| Camunda Hub WebSockets | 8060                                                                              |

The other ports from the previous table, including the management ports, are not opened by default. To open one, set a `ports` list on the entry.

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

1. Any pod in the release namespace.
2. With `allowDNS`, the `kube-dns` pods (label `k8s-app: kube-dns`) in `kube-system` on port 53 over UDP and TCP. If your cluster DNS uses other labels or another namespace, set `allowDNS: false` and add your own rule.
3. One rule for each resolved egress `allowedNamespaces` entry.
4. The `global.networkPolicy.egress.extraRules` entries, then the component `extraRules` entries.

All other egress is blocked. The chart doesn't generate `ipBlock` rules for the external endpoints it is configured with, because a `NetworkPolicy` matches pods, namespaces, and CIDRs, not hostnames. Add external destinations, such as a managed database or an OIDC provider, through `extraRules`, and in-cluster namespaces through `allowedNamespaces`.

When egress is on, `global.identity.auth.enabled` or a secondary storage is configured, and no egress `extraRules` or `allowedNamespaces` are set on any component, `helm install` prints a warning.

### Allow egress to other namespaces

Egress `allowedNamespaces` lists take the same entry forms as the ingress lists and follow the same inherit-or-replace rule. Unlike ingress, an egress entry has no default ports: an entry without `ports` allows every port in the selected namespace. Add a `ports` list to narrow it:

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

Outbound connectors call endpoints that are defined in process models, not in the chart values, so a fixed list of destinations rarely holds. Either keep egress off for Connectors:

```yaml
connectors:
  networkPolicy:
    egress:
      enabled: false
```

Or allow HTTPS to any address and keep the rest blocked:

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

Without `ports`, the egress entry allows every port in that namespace. The Orchestration Cluster ingress policy still limits Camunda Hub to ports 8080 and 26500.

### Connectors in another namespace

A Connectors release in `camunda-connectors` that calls an Orchestration Cluster in `camunda` needs both directions. On the Orchestration Cluster release, allow the ingress half, plus the egress half if Connectors exposes inbound webhooks that the cluster calls:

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

Allow the namespace of your ingress controller:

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

If the datastore namespace has its own ingress policies, it must also allow the Camunda namespace. A managed service outside the cluster has no namespace: add it with an `ipBlock` in `global.networkPolicy.egress.extraRules`.

### Upgrade order

When one release starts calling another, upgrade the receiving release first, so its ingress policy allows the caller before the caller sends traffic. Turn egress on last, on the calling release. If the two releases are separate Argo CD Applications, sync waves don't order them, so expect brief denials until both have synced.

### Migrate ingress `extraRules` to `allowedNamespaces`

An ingress rule that selects a namespace by name:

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

Egress is off by default, so an upgrade doesn't change existing ingress-only policies. To turn egress on, list the external dependencies of each component, add them as `extraRules` or egress `allowedNamespaces`, and then set `global.networkPolicy.egress.enabled: true`. The policies keep their names and are updated in place.

## What is and isn't isolated

Isolated by the chart:

- Pods of the components listed in [Policies the chart renders](#policies-the-chart-renders), when the component is enabled and its policy switch is on.
- Ingress: traffic from outside the release namespace is blocked, except for what you allow with `allowedNamespaces` and `extraRules`.
- Egress, only when you turn it on: traffic outside the release namespace, DNS, and your allowed namespaces and rules is blocked.

Not isolated:

- With the default values, nothing. The chart renders no `NetworkPolicy`.
- Egress, unless `global.networkPolicy.egress.enabled` is `true`.
- Ingress, if you set `global.networkPolicy.ingress.enabled` to `false`. Ingress isn't restricted, and a policy is rendered only if egress is on.
- Traffic between pods inside the release namespace. Every rendered policy allows it.
- Pods that don't have a rendered policy. The chart doesn't render policies for any other pods in the namespace, so those pods keep their existing network behavior.
- Clusters whose CNI doesn't enforce `NetworkPolicy`.

## Unverified statements

The following points are not confirmed by the chart files and are not included on this page:

- Enforcement results on specific platforms, such as GKE or KIND with Calico. The chart's guide refers to test evidence for these, but this page doesn't rely on it.
- Whether the draft changes are in the final 8.11 release.
