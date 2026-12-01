---
id: exposure
title: "Exposure"
sidebar_label: "Exposure"
description: "Create the load balancers in front of a Camunda 8 deployment on AWS, add TLS with your own certificate, and point your DNS name at the cluster."
pagination_prev: null
pagination_next: null
---

import { ChoicePanel, GuidedNext, GuidedProgress, GuidedWhen } from "@site/src/components/GuidedDeployment";
import OptionsRaftNlb from "./_generated/_options-raftNlb.md";
import OptionsTls from "./_generated/_options-tls.md";

The exposure stage creates the load balancers that users and clients reach, and nothing else: it creates no routing rules. The components attach their own path rules to the listeners that the stage publishes.

<GuidedProgress />

<GuidedWhen compute={["eks", "ec2"]}>

The exposure stage is part of the Amazon ECS Terraform. With Amazon EKS, an Ingress exposes Camunda: see [deploy to Amazon EKS](/self-managed/deployment/helm/cloud-providers/amazon/amazon-eks/amazon-eks.md). With Amazon EC2, the reference architecture creates an Application and a Network Load Balancer: see [deploy to Amazon EC2](/self-managed/deployment/manual/cloud-providers/amazon/aws-ec2.md). Decide on TLS below in both cases.

</GuidedWhen>

<GuidedWhen compute="ecs">

## Choose what you expose

| Endpoint               | Load balancer                      | Port       | Default                                                            |
| ---------------------- | ---------------------------------- | ---------- | ------------------------------------------------------------------ |
| Web applications, REST | Application Load Balancer (public) | 80, or 443 | Plain HTTP on 80, open to the internet. Suited to a demonstration. |
| gRPC                   | Network Load Balancer (public)     | 26500      | Open to the CIDR blocks you allow                                  |
| Management             | The Application Load Balancer      | 9600       | A listener without a rule: the endpoint isn't reachable            |
| Broker traffic         | Network Load Balancer (internal)   | 26502      | Created when you set `enable_raft_nlb = true`                      |

### Keep the management endpoint private

The management endpoint on 9600 is unauthenticated. The Camunda stage leaves its rule off, and you shouldn't turn it on without a reason. Reach it from a jump host, a VPN connected to the VPC, or ECS Exec, as the [add-zone script](./grow/single-to-dual-region.md#9-add-the-zone) does.

### Restrict access

`limit_access_to_cidrs` defaults to `0.0.0.0/0`. Set it to the CIDR blocks of your users and clients before you expose a real workload.

### Create the internal load balancer from the start

The internal load balancer carries the traffic between brokers on 26502. A single region doesn't use it. Brokers of a second region join the cluster through it, and adding it later can make Terraform replace the Orchestration Cluster ECS service. Set `enable_raft_nlb = true` and, in the Camunda stage, `enable_raft_listener = true`. The examples set both.

<ChoicePanel question="raftNlb">

<OptionsRaftNlb />

</ChoicePanel>

</GuidedWhen>

## Add TLS

TLS is opt-in. You bring a certificate and a DNS name, and the stage serves HTTPS.

<ChoicePanel question="tls">

<OptionsTls />

</ChoicePanel>

<GuidedWhen compute="ecs" tls="https">

1. Request or import a certificate in AWS Certificate Manager for the DNS name that clients will use, for example `camunda.example.com`, in the region of the load balancer.
1. Set both variables in `exposure.tfvars`:

   ```hcl
   alb_certificate_arn = "arn:aws:acm:eu-west-1:111111111111:certificate/abc"
   alb_public_hostname = "camunda.example.com"
   ```

1. Apply the stage. The load balancer serves HTTPS on 443, and port 80 redirects to it.
1. Create the DNS record yourself. Point `camunda.example.com` at the output `alb_dns_name`, with an alias or CNAME record in your DNS service. The stage doesn't manage DNS.

The hostname is required with a certificate. ACM doesn't issue certificates for the load balancer's own `*.elb.amazonaws.com` name, so every issuer and redirect URL is built from the hostname that you set.

</GuidedWhen>

<GuidedWhen compute="ecs">

## Create the exposure stage

1. Set the variables of the stage in `exposure.tfvars`:

   ```hcl
   prefix          = "camunda-demo"
   enable_raft_nlb = true

   # limit_access_to_cidrs = ["203.0.113.0/24"]
   ```

1. Apply the stages in order:

   ```bash
   ./procedure/compose.sh apply examples/greenfield
   ```

1. Read the address of the load balancer:

   ```bash
   terraform -chdir=terraform/exposure output alb_dns_name
   ```

## Use the stage inputs and outputs

| Input                             | Source        | Purpose                                                                 |
| --------------------------------- | ------------- | ----------------------------------------------------------------------- |
| `vpc_id`                          | Network stage | VPC of the load balancers and their security groups                     |
| `public_subnet_ids`               | Network stage | Subnets of the internet-facing load balancers                           |
| `private_subnet_ids`              | Network stage | Subnets of the internal load balancer. Required with `enable_raft_nlb`. |
| `camunda_ports_security_group_id` | Compute stage | Opens the Camunda ports inside the VPC                                  |

| Output                              | Used by                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------- |
| `alb_listener_http_webapp_arn`      | Camunda stage: HTTPS 443 with a certificate, HTTP 80 without               |
| `alb_listener_http_management_arn`  | Camunda stage: the management listener                                     |
| `nlb_grpc_arn`                      | Camunda stage: gRPC listener                                               |
| `nlb_raft_arn`, `nlb_raft_dns_name` | Camunda stage and the second region, empty unless `enable_raft_nlb` is set |
| `alb_dns_name`, `nlb_grpc_dns_name` | You: the targets of your DNS records                                       |
| `public_base_url`                   | Identity stage: the scheme and host that OIDC redirect URIs are built from |

## Troubleshoot the exposure stage

### alb_public_hostname must be set when alb_certificate_arn is set.

You set a certificate without a DNS name. Set `alb_public_hostname` to the name on the certificate. Without it, redirects and issuers would use the load balancer's own name, which no certificate can cover.

### enable_raft_nlb = true requires private_subnet_ids (at least 3).

The internal load balancer needs three private subnets. Pass the `private_subnet_ids` output of the network stage. The helper script does it for you.

### The browser reports a certificate name mismatch

The DNS record doesn't point at the load balancer, or you opened the load balancer's own name. Open the page with the hostname from `alb_public_hostname`, and check that the record points at `alb_dns_name`.

</GuidedWhen>

## Next steps

- [Identity](./identity.md)
- [Orchestration Cluster](./orchestration-cluster/overview.md)
- [Grow to two regions](./grow/single-to-dual-region.md)

<GuidedNext />
