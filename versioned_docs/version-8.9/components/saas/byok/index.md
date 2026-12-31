---
id: overview
title: Encryption
description: Learn how to configure AWS BYOK (Bring Your Own Key) for Camunda 8 SaaS clusters.
---

import PageDescription from '@site/src/components/PageDescription';
import TickImg from '/static/img/icon-list-tick.png';

<PageDescription />

## About

Camunda 8 SaaS encrypts all cluster data at rest, using one of the following key options:

- **Default:** cloud provider–managed keys
- **Bring Your Own Key (BYOK):** for stricter compliance or control, use your own **AWS KMS** key, available for clusters hosted in AWS Regions

## What is encryption?

With BYOK, Camunda 8 SaaS uses your customer-managed key stored in your AWS account.

You control the key’s lifecycle, including creation, access, rotation, and logging, while Camunda handles encryption and decryption operations.

| Category          | Details                                          |
| ----------------- | ------------------------------------------------ |
| Availability      | AWS-hosted clusters only                         |
| Encrypted storage | Document, backup, Zeebe, and Elasticsearch disks |
| Setup             | Configure the key during cluster creation        |
| Rotation          | Managed in AWS KMS (not through Camunda)         |
| Logging           | Key usage visible in AWS CloudTrail              |

## Encryption models

**Encryption at rest** protects stored data from unauthorized access.

Camunda 8 SaaS supports three encryption models:

| Type                    | Managed by | Description                                                |
| ----------------------- | ---------- | ---------------------------------------------------------- |
| Camunda-managed         | Camunda    | Default encryption, handled automatically                  |
| AWS managed             | AWS        | Encryption in your account, but AWS controls key lifecycle |
| Customer-managed (BYOK) | You        | You create, own, and manage the key in your AWS account    |

Industries such as finance, healthcare, and government often require this level of control for compliance reasons.

With BYOK, you maintain visibility through **AWS CloudTrail** and **Amazon CloudWatch**, apply your own rotation policies, and centralize audit logs in your AWS account.

## Responsibilities

With BYOK, responsibility for encryption is shared between you and Camunda, as detailed in the following table:

| Responsibility                                           |                            Customer                            |                            Camunda                             |
| -------------------------------------------------------- | :------------------------------------------------------------: | :------------------------------------------------------------: |
| Create and manage the AWS KMS key                        | <img src={TickImg} class="table-tick" alt="Yes" width="15px"/> |                                                                |
| Ensure the key and cluster are in the same AWS Region    | <img src={TickImg} class="table-tick" alt="Yes" width="15px"/> |                                                                |
| Configure key policies granting Camunda access           | <img src={TickImg} class="table-tick" alt="Yes" width="15px"/> |                                                                |
| Encrypt and decrypt customer data using the provided key |                                                                | <img src={TickImg} class="table-tick" alt="Yes" width="15px"/> |
| Surface any key-related errors in the Console            |                                                                | <img src={TickImg} class="table-tick" alt="Yes" width="15px"/> |

:::warning Key management
If your AWS KMS key is disabled, deleted, or permissions are revoked, your cluster and its data become inaccessible. For details on how Camunda responds when an external AWS KMS key becomes disabled, deleted, or misconfigured, see [key state behavior](/components/saas/byok/key-state-behavior.md).
:::

## Cost implications

Using external encryption keys with **AWS KMS** incurs costs directly in your AWS account. Camunda does not charge for the feature itself, but you are responsible for AWS KMS key storage, management, and persistence of logs.

| Cost type       | Description                                             | Notes                                                      |
| --------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| KMS key storage | Monthly charge for each AWS KMS key                     | Depends on AWS Region and key type                         |
| CloudTrail logs | Charges for storing and accessing AWS CloudTrail events | Includes encryption/decryption activity by Camunda cluster |

:::note
Customers are not charged for key usage operations (for example, encrypting or decrypting) as per [AWS KMS pricing](https://aws.amazon.com/kms/pricing/).
:::

:::warning Cost responsibility
You are responsible for monitoring AWS KMS key storage, management, and log persistence costs.
:::

### Cost optimization tips

- Use separate keys only when necessary to avoid extra storage fees.
- Review AWS CloudTrail retention settings to balance compliance and storage cost.
