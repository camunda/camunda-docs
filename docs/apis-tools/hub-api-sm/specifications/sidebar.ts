import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "doc",
      id: "apis-tools/hub-api-sm/specifications/hub-api",
    },
    {
      type: "category",
      label: "Catalog",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/ingest-catalog-assets",
          label: "Ingest catalog assets",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-catalog-asset",
          label: "Delete a catalog asset",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-catalog-assets",
          label: "Search catalog assets",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-catalog-asset-project-usages",
          label: "Search the projects using a catalog asset",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-catalog-asset-file-usages",
          label: "Search the files using a catalog asset",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-project-catalog-asset-usages",
          label: "Search the catalog assets used within a project",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Cluster",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-cluster-registrations",
          label: "Get all cluster registrations",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-cluster-registration",
          label: "Create or update a cluster registration",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-cluster-usage-metrics",
          label: "Get cluster usage metrics",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/remove-cluster-registration",
          label: "Remove a cluster registration",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "Credential",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-credential",
          label: "Create a credential",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-credential",
          label: "Get a credential",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-credential",
          label: "Update a credential",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-credential",
          label: "Delete a credential",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-credentials",
          label: "Search credentials",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-credential-deployments",
          label: "Get a credential's deployment on each environment",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-credential-deployment",
          label: "Get a credential's deployment on an environment",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/deploy-credential-to-environment",
          label: "Deploy a credential to an environment",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/undeploy-credential-from-environment",
          label: "Undeploy a credential from an environment",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "Environment",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-environments",
          label: "Get all environments",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-workspace-environments",
          label: "Get a workspace's assigned environments",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/replace-workspace-environments",
          label: "Replace a workspace's assigned environments",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-project-environments",
          label: "Get a project's available environments",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-project-default-environment",
          label: "Get a project's default environment",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/set-project-default-environment",
          label: "Set a project's default environment",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/remove-project-default-environment",
          label: "Remove a project's default environment",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "File",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-file",
          label: "Create a file",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-file",
          label: "Get a file",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-file",
          label: "Update a file",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-file",
          label: "Delete a file",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/permanently-delete-file",
          label: "Permanently delete a file",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-files",
          label: "Search files",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-recently-deleted-files",
          label: "Search recently deleted files",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-file",
          label: "Restore a recently deleted file",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/purge-file",
          label: "Purge a file from all version history",
          className: "api-method delete",
        },
      ],
    },
    {
      type: "category",
      label: "Folder",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-folder",
          label: "Create a folder",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-folder",
          label: "Get a folder",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-folder",
          label: "Update a folder",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-folder",
          label: "Delete a folder",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/permanently-delete-folder",
          label: "Permanently delete a folder",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-recently-deleted-folders",
          label: "Search recently deleted folders",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-folder",
          label: "Restore a recently deleted folder",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Info",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-info",
          label: "Get API info",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Project",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-project",
          label: "Create a project",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-project",
          label: "Get a project",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-project",
          label: "Update a project",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-project",
          label: "Delete a project",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/permanently-delete-project",
          label: "Permanently delete a project",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-projects",
          label: "Search projects",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-recently-deleted-projects",
          label: "Search recently deleted projects",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-project",
          label: "Restore a recently deleted project",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Project Snapshot",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-project-snapshot",
          label: "Create a project snapshot",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-project-snapshot",
          label: "Get a project snapshot",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-project-snapshot",
          label: "Update a project snapshot",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-project-snapshot",
          label: "Delete a project snapshot",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-project-snapshots",
          label: "Search project snapshots",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-project-snapshot",
          label: "Restore a project snapshot",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/request-project-snapshot-review",
          label: "Request a review of a project snapshot",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/submit-project-snapshot-review",
          label: "Submit a review decision for a project snapshot",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/duplicate-project-snapshot",
          label: "Duplicate a project snapshot",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-project-snapshot-external-resources",
          label:
            "Check whether a project snapshot references external resources",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Version",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-version",
          label: "Create a version",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-version",
          label: "Get a version",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-version",
          label: "Update a version",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-version",
          label: "Delete a version",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-versions",
          label: "Search versions",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-version",
          label: "Restore a version",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Workspace",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/create-workspace",
          label: "Create a workspace",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/get-workspace",
          label: "Get a workspace",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/update-workspace",
          label: "Update a workspace",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/delete-workspace",
          label: "Delete a workspace",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/permanently-delete-workspace",
          label: "Permanently delete a workspace",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-workspaces",
          label: "Search workspaces",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-recently-deleted-workspaces",
          label: "Search recently deleted workspaces",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/restore-workspace",
          label: "Restore a recently deleted workspace",
          className: "api-method post",
        },
      ],
    },
    {
      type: "category",
      label: "Member",
      items: [
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/add-member",
          label: "Add or update a member",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/remove-member",
          label: "Remove a member",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "apis-tools/hub-api-sm/specifications/search-members",
          label: "Search members",
          className: "api-method post",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
