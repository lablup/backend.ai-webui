---
navTitle: Projects
---

<a id="manage-projects"></a>

# Manage projects

Superadmins can view every project in the cluster on the Projects page and create, edit, deactivate,
activate, and purge them. Each row also carries a shortcut for granting Project Admin authority.

The list excludes personal projects by default; remove the pre-applied **Type** filter to include them.

![](images/projects_page.webp)

The **Active** and **Inactive** buttons above the list choose which projects are listed, and the property
filter next to them narrows the list by **Name**, **Resource Policy**, **Project ID**,
**Created At**, or **Modified At**. **Project ID** must be a full UUID, and **Created At** and
**Modified At** take a date and time.

The **Modified At** and **Status** columns are hidden by default and can be shown using the
column-settings gear button (⚙) below the table, next to the pagination controls. **Status** shows whether a project is
**Active** or **Inactive**. Your column choices are persisted per browser across sessions.

<a id="create-and-edit-projects"></a>

## Create and edit projects

Click **Create Project** to create a project, or the **Edit** action in a project's row to change it. The dialog
contains the following fields:

- **Name** and **Description**: The name and an optional description of the project.
- **Resource Policy**: The [project resource policy](admin_resource_policies.md#project-resource-policy) applied to the project.
- **Allowed Resource Groups**: The resource groups in which the project's members can create sessions.
- **Allowed Folder Hosts**: The storage hosts the project can use for its folders.
- **Max allowed** resources: The maximum amount of each resource type the project can use.
- **Container Registry for Image Commit**: The registry and the registry project in which the images that
  users commit from their sessions are stored.
- **Is Active?**: Whether the project is active.

To change the resource policy of several projects at once, select them with the row checkboxes and click
**Bulk Edit**.

<a id="purge-projects"></a>

## Deactivate and purge projects

Click the **Deactivate** action in a project's row to deactivate the project. You can activate it again with the
**Activate** action in the **Inactive** list.

To remove a project permanently, deactivate it first. Then click **Inactive** above the list, click the
**Purge** action in the project's row, and type the project name to confirm.

:::danger
Purging a project is irreversible.
:::

Model Store projects cannot be edited, deactivated, or purged from this page.

<a id="set-project-admin"></a>

## Set project admins

Instead of locating the project's role on the RBAC Management page, you can manage a project's
administrators directly from the project list.

1. Locate the project in the Projects list.
2. Click the **Set Project Admin** (shield) action in the row. The action is unavailable for Model Store
   projects.
3. The **Set Project Admin** dialog opens.

![=600px](images/set_project_admin_modal.webp)

The dialog contains:

- An information alert explaining that granting project admin permission automatically adds the project
  to the user's allowed project list, so the user can access the project afterwards.
- A **Search and select users** field where you can pick one or more accounts, followed by an **Add**
  button that grants them project admin permission.
- A table of the users who currently hold the permission, showing each user's email and ID, with a
  **Revoke admin permission** action at the end of the row.

The dialog stays open after each change, so you can grant and revoke several people in one sitting. If
only part of a batch succeeds, the failures are reported per user.

:::warning
Revoking project admin permission does **not** remove the project from the user's allowed project list.
To take away access to the project as well, remove it from that list manually — see
[Browse and manage users](admin_users.md#create-and-update-users).
:::

For the full role and permission model behind this shortcut, and for the equivalent flow on the RBAC
Management page, refer to the [Grant Project Admin authority](rbac_management.md#grant-project-admin) section.
