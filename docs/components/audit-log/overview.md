---
id: overview
title: Audit log
sidebar_label: Audit log
description: A high-level overview of the audit log in Camunda 8.
---

import BPMNIcon from "@site/docs/components/assets/icon-bpmn.png";
import DocsIcon from "@site/docs/components/assets/icon-docs.png";
import PlayIcon from "@site/docs/components/assets/icon-play.png";
import AoGrid from '../react-components/\_ao-card';

Use the audit log to investigate operations on process instances, identities, and user tasks.

## About

An audit entry identifies the operation, when it took place, the affected entity, and the actor when known. Which operations appear depends on your audit log configuration.

Use the audit log to:

- Check who modified a process instance during an incident.
- Review task assignments and completions to verify that required steps took place.
- Identify the recorded operations that preceded a failure.

For example, an audit entry can tell you who set a variable. To see the value they wrote, use [variable history](./overview/variable-history.md).

## Impact on secondary storage

When the audit log is active, a record is written to [secondary storage](../../self-managed/concepts/secondary-storage/index.md) for every applicable operation instance. By default, only user operations are tracked, not [client](../zeebe/technical-concepts/architecture.md#clients) operations. With this default behavior, you can expect a 3.5% increase in disk usage.

:::warning
The audit log is enabled by default. Because of the increase in resource usage on secondary storage, you may see increased costs associated with this feature.
:::

You can configure the audit log to fine tune log thoroughness and resource usage according to your needs:

- [SaaS](../saas/clusters/configure-audit-log.md)
- [Self-Managed](../../self-managed/concepts/audit-log/configure.md)

## Get started

Start auditing operations in Operate, Tasklist, and Admin (formerly Orchestration Cluster Identity).

<AoGrid ao={[
{
link: "../../operate/userguide/audit-operations",
title: "Audit operations in Operate",
image: PlayIcon,
description: "Learn how to audit operations in Camunda 8 Operate.",
},
{
link: "../../tasklist/userguide/audit-task-history",
title: "Audit task history in Tasklist",
image: PlayIcon,
description: "Learn how to audit task history in Camunda 8 Tasklist.",
},
{
link: "../../admin/audit-operations",
title: "Audit operations in Admin",
image: PlayIcon,
description: "Learn how to audit operations in Camunda 8 Admin.",
},
]} columns={3}/>

## Learn the fundamentals

Learn fundamental concepts about how the audit log works and how to access its data.

<AoGrid ao={[
{
link: "recorded-operations",
title: "Recorded operations",
image: DocsIcon,
description: "Learn what operations are recorded in the audit log.",
},
{
link: "access-control",
title: "Access control",
image: DocsIcon,
description: "Reference the permissions required to access audit log entries.",
},
{
link: "operation-structure",
title: "Operation data structure",
image: DocsIcon,
description: "Learn how operation data from the audit log is presented in different contexts.",
},
{
link: "variable-history",
title: "Variable history",
image: DocsIcon,
description: "See how a value changed and when the history can have gaps.",
},
]} columns={2} className="ao-grid ao-grid-cols-2"/>

## Explore further resources

Once you have a foundational understanding of the audit log, explore these additional resources:

- [Use the Camunda REST API to access the audit log](../../apis-tools/orchestration-cluster-api-rest/specifications/search-audit-logs.api.mdx)
