---
id: scope-assets-to-workspaces
title: Scope assets to workspaces
description: "Make a catalog asset available only to the workspaces that need it by listing their workspace keys in the asset README."
keywords: [catalog, element templates, hub, workspaces, scope, governance]
---

Make a catalog asset available only to the workspaces that need it. For example, keep finance connectors and templates in the finance team's workspaces instead of offering them to every workspace in your organization.

## How workspace scoping works

You set the scope of each asset in its `README.md` frontmatter, in the same place as its `category` and `tags`. The scope is applied when your CI/CD pipeline [syncs the catalog](./getting-started.md#connect-the-repository-to-hub):

- **No `workspaces` field**: The asset is available to all workspaces in your organization. This is the default, so assets you published before scoping existed keep working without any change.
- **A list of workspace keys**: The asset is available to exactly those workspaces.
- **An empty list** (`workspaces: []`): The asset is available to no workspace.

One asset can be available to several workspaces. You don't need to copy an asset or run a separate sync for each workspace. List all the workspaces in the same README.

Scope is part of the asset's source in your repository. You can't change it in Camunda Hub. To change it, edit the README and run the sync again.

## Find a workspace key

Workspaces are referenced by their **workspace key**, never by name. Workspace names aren't unique in an organization and can be renamed at any time. Keys don't change, so renaming a workspace doesn't change which assets are available in it.

To find the key of a workspace, use one of these options:

- Open the workspace in Camunda Hub. The key is the UUID in the URL, for example `https://hub.camunda.io/workspaces/0108f0ef-5c76-4a75-a602-45a9f04554fd/projects`.
- Call the **Search workspaces** endpoint of the Camunda Hub API for [SaaS](/apis-tools/hub-api-saas/specifications/search-workspaces.api.mdx) or [Self-Managed](/apis-tools/hub-api-sm/specifications/search-workspaces.api.mdx). Each workspace in the response has a `workspaceKey`.

## Scope an asset to workspaces

To make an asset available only to specific workspaces:

1. Open the asset's `README.md` in your catalog repository.
2. Add a `workspaces` list to the frontmatter, with one workspace key per entry:

   ```markdown
   ---
   template: invoice-approval.json
   category: Finance
   tags:
     - invoice
     - approval
   workspaces:
     - 0108f0ef-5c76-4a75-a602-45a9f04554fd
     - 7c2a91bd-4e13-4a80-9f52-c1d8b6e07a31
   ---

   ## Invoice approval

   Routes invoices above the approval limit to the finance team.
   ```

3. Commit the change, and run the sync. With the [example repository](https://github.com/camunda/catalog-template), the sync runs automatically on every push to `main`.

Changing the scope doesn't change the element template, so you don't need to increment its `version`.

## Change or remove a scope

Every sync replaces the scope of each submitted asset with the scope declared in its README:

- To **add or remove a workspace**, edit the `workspaces` list, and run the sync.
- To **make an asset available to all workspaces again**, remove the `workspaces` field, and run the sync.

:::caution
Removing the `workspaces` field doesn't keep the previous scope. It makes the asset available to every workspace in your organization. To stop offering an asset to every workspace, use an empty list (`workspaces: []`) or [unpublish the asset](./manage-asset-lifecycle.md#unpublish-an-asset).
:::

## Validation rules

The catalog validates the workspace keys of every asset before it applies a submission:

- A **blank** or **unknown** workspace key rejects the entire submission with a `400 Bad Request`, and no changes are applied. The error lists every affected asset and the keys it couldn't match.
- A key of a workspace that is in [**Recently deleted**](/components/hub/workspace/manage-projects/recently-deleted.md) is still valid. If the workspace is restored, it regains access to the assets that list its key.
- A key of a **permanently deleted** workspace is unknown. Remove it from the README before the next sync.

Like the other [ingestion rules](./getting-started.md#version-your-element-templates), the submission is validated and applied as a single transaction.

:::note Self-Managed
Upgrade Camunda Hub before you add `workspaces` to your READMEs. A Camunda Hub version without workspace scoping rejects the unknown frontmatter field, and the sync fails with a `400 Bad Request`.
:::

## Where scoped assets appear

Scoping controls which workspaces can discover and apply an asset. It doesn't change where an asset is already used.

| Where                                                                                                                                                                                              | What changes                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog browsing and search in a workspace, and the modeler's [compact menu](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md#find-reusable-assets-in-the-modeling-menus) | Only assets available to the current workspace are listed. Assets scoped to other workspaces don't appear at all. They aren't shown as disabled.                                                   |
| Asset details page                                                                                                                                                                                 | The **Workspaces** card shows where the asset is available. See [Check where an asset is available](#check-where-an-asset-is-available).                                                           |
| [**Asset usage**](./track-asset-usage.md) tab                                                                                                                                                      | No change. The **Workspaces** and **Projects** columns still count where the asset is _used_, not where it's available. Organization administrators and owners still see every asset in the table. |
| Existing diagrams                                                                                                                                                                                  | No change to the diagram. Elements that already use the template keep their reference, even after you remove their workspace from the scope.                                                       |

### Check where an asset is available

Open an asset in the catalog to see its details page. The **Workspaces** card shows one of the following:

- **Available to all workspaces in organization**: The README has no `workspaces` field.
- **_N_ workspaces can use this asset**: The asset is scoped to a list of workspaces. Each entry links to its workspace. When the list has more than five workspaces, you can search it by workspace name.
- **No workspaces defined yet**: The asset is scoped to an empty list, so no workspace can use it. Only organization administrators and owners see this message.

The card is read-only. The list includes only the workspaces you have access to.

The catalog asset read and search responses of the Camunda Hub API also return the scope: `workspaceScope` is `ALL` or `SELECTED`, and `workspaces` lists the assigned workspace keys. When `workspaceScope` is `ALL`, `workspaces` is empty.

## Next steps

- [Get started with the catalog](./getting-started.md) — set up the repository and CI/CD pipeline.
- [Track catalog asset usage](./track-asset-usage.md) — see where your assets are used across workspaces and projects.
- [Use catalog assets in Hub](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md) — learn how delivery teams discover and apply published assets while modeling.
