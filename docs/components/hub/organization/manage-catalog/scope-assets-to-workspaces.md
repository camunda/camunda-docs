---
id: scope-assets-to-workspaces
title: Scope assets to workspaces
description: "Make a catalog asset available only to the workspaces that need it by listing their workspace keys in the asset README."
keywords: [catalog, element templates, hub, workspaces, scope, governance]
---

Make a catalog asset available only to the workspaces that need it. For example, keep finance connectors and templates in the finance team's workspaces instead of offering them to every workspace in your organization.

## Prerequisites

- Write access to your catalog repository, with a CI/CD pipeline that [syncs the catalog](./getting-started.md).
- The workspace keys of the workspaces you want to scope assets to. See [Find a workspace key](#find-a-workspace-key).
- To see every asset and its full scope in Camunda Hub, an **Org Admin** or **Org Owner** role.

## How workspace scoping works

You set the scope of each asset in its `README.md` frontmatter, in the same place as its `category` and `tags`. The scope is applied when your CI/CD pipeline [syncs the catalog](./getting-started.md#connect-the-repository-to-hub):

- **No `workspaces` field**: The asset is available to all workspaces in your organization. This is the default, so assets you published before scoping existed keep working without any change.
- **A list of workspace keys**: The asset is available to exactly those workspaces.
- **An empty list** (`workspaces: []`): The asset is available to no workspace.

One asset can be available to several workspaces. You don't need to copy an asset or run a separate sync for each workspace. List all the workspaces in the same README.

Scope lives in your catalog repository. You can't change it in Camunda Hub. To change it, edit the README and run the sync again.

## Find a workspace key

Workspaces are referenced by their **workspace key**, never by name. Workspace names aren't unique in an organization and can be renamed at any time. Keys don't change, so renaming a workspace doesn't change which assets are available in it.

To find the key of a workspace, use one of these options:

- Open the workspace in Camunda Hub. The key is the UUID that follows `/workspaces/` in the URL in your browser, for example `.../workspaces/0108f0ef-5c76-4a75-a602-45a9f04554fd/projects`.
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

If you [publish from multiple repositories](./sync-multiple-repositories.md), the scope follows the asset's README in the repository that syncs it last. When a repository adopts an asset from another source, the scope in the adopting repository's README replaces the previous scope.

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
Upgrade Camunda Hub to Camunda 8.11 or later before you add `workspaces` to your READMEs. Earlier Camunda Hub versions don't support workspace scoping. They reject the unknown frontmatter field, and the sync fails with a `400 Bad Request`.
:::

## Where scoped assets appear

Scoping controls which workspaces can discover and apply an asset. It doesn't change where an asset is already used.

| Where                                                                                                                                                                                      | What changes                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Organization catalog** (**Catalog > Organization catalog > Browse assets**)                                                                                                              | Members see assets available to all workspaces, plus assets scoped to any workspace they're a member of. **Org Admins** and **Org Owners** see every published asset, except assets scoped to an empty list. Assets a user can't see don't appear at all. They aren't shown as disabled. |
| The modeler's [compact menu](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md#find-reusable-assets-in-the-modeling-menus), **Browse all**, and **Change element** | Only assets available to the workspace that contains the diagram are offered.                                                                                                                                                                                                            |
| Asset details page                                                                                                                                                                         | The **Workspaces** card shows where the asset is available. See [Check where an asset is available](#check-where-an-asset-is-available). Members can only open the details page of an asset that's available to one of their workspaces.                                                 |
| [**Asset usage**](./track-asset-usage.md) tab                                                                                                                                              | No change. The **Workspaces** and **Projects** columns still count where the asset is _used_, not where it's available. Org Admins and Org Owners still see every asset in the table, including assets scoped to an empty list.                                                          |
| Existing diagrams                                                                                                                                                                          | No change. Elements that already use the template keep working, even after you remove their workspace from the scope.                                                                                                                                                                    |

### Check where an asset is available

Open an asset in the catalog to see its details page. The **Workspaces** card shows one of the following:

- **Available to all workspaces in organization**: The README has no `workspaces` field.
- **_N_ workspaces can use this asset**: The asset is scoped to a list of workspaces. Each entry links to its workspace. When the list has more than five workspaces, you can search it by workspace name.
- **No workspaces defined yet**: The asset is scoped to an empty list, so no workspace can use it. Only organization administrators and owners see this message.

The card is read-only, and the workspaces are sorted by name. The list includes only the workspaces you have access to. Workspaces in **Recently deleted** aren't listed, even though their keys stay in the asset's scope, so the card can show fewer workspaces than the README lists.

The **Search catalog assets** response of the Camunda Hub API also returns the scope of each asset for [SaaS](/apis-tools/hub-api-saas/specifications/search-catalog-assets.api.mdx) and [Self-Managed](/apis-tools/hub-api-sm/specifications/search-catalog-assets.api.mdx): `workspaceScope` is `ALL` or `SELECTED`, and `workspaces` lists the assigned workspace keys. When `workspaceScope` is `ALL`, `workspaces` is empty.

## Next steps

- [Get started with the catalog](./getting-started.md) — set up the repository and CI/CD pipeline.
- [Track catalog asset usage](./track-asset-usage.md) — see where your assets are used across workspaces and projects.
- [Use catalog assets in Hub](/components/hub/workspace/modeler/element-templates/use-catalog-assets.md) — learn how delivery teams discover and apply published assets while modeling.
