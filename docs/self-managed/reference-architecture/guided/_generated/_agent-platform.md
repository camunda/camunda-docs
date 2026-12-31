<!-- Generated from src/components/GuidedDeployment/model.js and graph.js by generate.js. Don't edit. -->

These instructions are for AI agents that guide a user through Find your architecture with the Markdown pages only. Read the [agent instructions](/self-managed/reference-architecture/guided/agent-interview.md) first: they explain the choices, the order, and the notation.

This step asks 2 questions, one at a time, in this order. Apply the rules to the choices that you hold, and offer the available options only. Record the answer of the user before you go on. When only one option is available, don't ask, and record nothing: say that it applies, and why.

#### Question `provider`

Ask: "Which cloud provider do you use?" Applies always.

| Option ID | Option                              | Description |
| --------- | ----------------------------------- | ----------- |
| `aws`     | Amazon Web Services (AWS) (default) |             |
| `azure`   | Microsoft Azure                     |             |
| `gcp`     | Google Cloud                        |             |

Rules:

- `provider.azure.requires.operations`: `azure` is unavailable unless `operations` is `kubernetes`. Reason: On Microsoft Azure, Camunda runs on Kubernetes (AKS) only.
- `provider.azure.requires.availability`: `azure` is unavailable unless `availability` is `standard`. Reason: The Microsoft Azure reference architecture runs in one region only, so it can't recover from a region loss in minutes.
- `provider.gcp.requires.operations`: `gcp` is unavailable unless `operations` is `kubernetes`. Reason: On Google Cloud, Camunda runs on Kubernetes (GKE) only.
- `provider.gcp.requires.availability`: `gcp` is unavailable unless `availability` is `standard`. Reason: The Google Cloud reference architecture runs in one region only, so it can't recover from a region loss in minutes.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `aws`, the default, if it's available.

#### Question `platform`

Ask: "Where does Camunda run?" Applies always.

| Option ID | Option                                  | Description                                                |
| --------- | --------------------------------------- | ---------------------------------------------------------- |
| `eks`     | Amazon EKS (default)                    | Kubernetes, with the Helm chart.                           |
| `rosa`    | Red Hat OpenShift Service on AWS (ROSA) | OpenShift with hosted control planes, with the Helm chart. |
| `ecs`     | Amazon ECS with Fargate                 | Containers without operating Kubernetes.                   |
| `ec2`     | Amazon EC2                              | Virtual machines, with the Camunda application.            |
| `aks`     | Azure Kubernetes Service (AKS)          | Kubernetes, with the Helm chart.                           |
| `gke`     | Google Kubernetes Engine (GKE)          | Kubernetes, with the Helm chart.                           |

Rules:

- `platform.eks.requires.provider`: `eks` is unavailable unless `provider` is `aws`. Reason: Runs on AWS.
- `platform.eks.requires.operations`: `eks` is unavailable unless `operations` is `kubernetes`. Reason: Only when your team prefers Kubernetes.
- `platform.eks.recommends.0`: `eks` is recommended when `provider` is `aws` and `operations` is `kubernetes`.
- `platform.eks.nearest`: if a change makes a chosen `eks` unavailable, replace it with the first available of `aks` or `gke`.
- `platform.rosa.requires.provider`: `rosa` is unavailable unless `provider` is `aws`. Reason: Runs on AWS.
- `platform.rosa.requires.operations`: `rosa` is unavailable unless `operations` is `openshift`. Reason: Only when your team prefers Red Hat OpenShift.
- `platform.rosa.recommends.0`: `rosa` is recommended when `provider` is `aws` and `operations` is `openshift`.
- `platform.rosa.nearest`: if a change makes a chosen `rosa` unavailable, replace it with the first available of `eks`, `aks`, or `gke`.
- `platform.ecs.requires.provider`: `ecs` is unavailable unless `provider` is `aws`. Reason: Runs on AWS.
- `platform.ecs.requires.operations`: `ecs` is unavailable unless `operations` is `containers`. Reason: Only when your team prefers managed containers.
- `platform.ecs.requires.analyze`: `ecs` is unavailable unless `analyze` is `no`. Reason: The Amazon ECS reference architectures don't deploy Optimize, and no guide runs it on Amazon ECS.
- `platform.ecs.recommends.0`: `ecs` is recommended when `provider` is `aws` and `operations` is `containers`.
- `platform.ecs.nearest`: if a change makes a chosen `ecs` unavailable, replace it with the first available of `eks`, `aks`, or `gke`.
- `platform.ec2.requires.provider`: `ec2` is unavailable unless `provider` is `aws`. Reason: Runs on AWS.
- `platform.ec2.requires.operations`: `ec2` is unavailable unless `operations` is `vms`. Reason: Only when your team prefers virtual machines.
- `platform.ec2.requires.analyze+design`: `ec2` is unavailable unless `analyze` is `no` and `design` is `no`. Reason: The manual installation on virtual machines doesn't support Optimize, Management Identity, or Camunda Hub.
- `platform.ec2.recommends.0`: `ec2` is recommended when `provider` is `aws` and `operations` is `vms`.
- `platform.ec2.nearest`: if a change makes a chosen `ec2` unavailable, replace it with the first available of `ecs`, `eks`, `aks`, or `gke`.
- `platform.aks.requires.provider`: `aks` is unavailable unless `provider` is `azure`. Reason: Runs on Microsoft Azure.
- `platform.aks.recommends.0`: `aks` is recommended when `provider` is `azure`.
- `platform.aks.nearest`: if a change makes a chosen `aks` unavailable, replace it with the first available of `eks` or `gke`.
- `platform.gke.requires.provider`: `gke` is unavailable unless `provider` is `gcp`. Reason: Runs on Google Cloud.
- `platform.gke.recommends.0`: `gke` is recommended when `provider` is `gcp`.
- `platform.gke.nearest`: if a change makes a chosen `gke` unavailable, replace it with the first available of `eks` or `aks`.

Without a choice: the only available option, or else the first available option in the table that is recommended, or else `eks`, the default, if it's available.

**Next:** read [Technical options](/self-managed/reference-architecture/guided/technical-options.md).
