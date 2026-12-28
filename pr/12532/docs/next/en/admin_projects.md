---
navTitle: Projects
---

<a id="manage-projects"></a>

# Projects

Superadmins create and manage projects here. In the admin console, open **Operations** > **Projects**.

A project groups users who work together. It decides which resource groups and storage hosts they can use, and how much CPU, memory, and accelerator capacity the project can use at the same time.

![](images/projects_page.webp)

**Active** and **Inactive** switch between the two lists. The filter searches by name, type, resource policy, project ID, creation date, and the date of the last change. For a project ID, enter the complete ID.

Personal projects are hidden by a **Type** filter that is already set. Remove it to see them.

<a id="create-and-edit-projects"></a>

## Create a project

1. Click **Create Project**.
2. Enter a **Name** and fill in the other [fields](#project-fields).
3. Click **OK**.
4. To add a user, [edit the user](admin_users.md#edit-a-user) and select the project. You can also [edit several users at once](admin_users.md#bulk-edit-users), but there the projects you select replace the ones the users have now.

To change a project later, click **Edit** (pencil icon) next to its name.

<a id="project-fields"></a>

### Project fields

| Field | What it does | Values and limits |
|---|---|---|
| **Name** | Identifies the project | Required. Letters and numbers, with single `-`, `_`, or `.` between them |
| **Description** | A note about the project | Optional |
| **Resource Policy** | The [project resource policy](admin_resource_policies.md#project-resource-policy) that limits the project's folders | One policy |
| **Allowed Resource Groups** | The resource groups in which members can start sessions | Members can also use the groups allowed for their domain or keypair, whatever you select here |
| **Allowed Folder Hosts** | The storage hosts for folders. If you remove a host here, members can still use it if their domain or [keypair resource policy](admin_resource_policies.md#keypair-resource-policy) allows it | Any number |
| **Max allowed** CPU, memory, and accelerators | The most the project can use at the same time | No limit if empty. Memory up to 300 PiB |
| **Container Registry for Image Commit** | The registry that stores the images members save from their sessions | Fill in both the registry and its project, the name that groups images there, or neither. If empty, sessions cannot be saved as images |
| **Is Active?** | Whether the project can be used | On for a new project |

To give several projects the same resource policy, select them with the checkboxes and click **Bulk Edit**.

Model Store projects cannot be edited, deactivated, or purged here. The personal project of a user cannot be deactivated or purged either.

<a id="set-project-admin"></a>
<a id="project-admin-set-project-admin"></a>

## Choose project admins

A project admin sees the users of one project and manages its sessions and deployments, without being a superadmin. [Project admin features](project_admin.md#project-admin-features) describes what they see.

1. Click **Set Project Admin** (shield icon) next to the project's name. Model Store projects have no project admins.
2. In **Search and select users**, select one or more users of your domain.
3. Click **Add**. The users appear in the list below. If they were not in the project, they are added to it.

![=600px](images/set_project_admin_modal.webp)

If some users cannot be added, a list shows the reasons. They stay selected, so fix the cause and click **Add** again.

To take the permission away, click **Revoke admin permission** at the end of the user's row. The user stays in the project. To remove them from it as well, [edit the user](admin_users.md#edit-a-user).

To see the role behind this permission, click **View RBAC permissions** next to the title of the dialog.

<a id="purge-projects"></a>

## Deactivate or purge a project

Click **Deactivate** next to the project's name and confirm. The project moves to the **Inactive** list. To bring it back, click **Activate** there.

Running sessions and deployments go on. If you want to end them, [terminate the sessions](admin_sessions.md#terminate-any-session) and [delete the deployments](admin_deployments.md#admin-delete-a-deployment). Members lose the storage hosts that only **Allowed Folder Hosts** of this project gave them.

:::danger
Purging a project cannot be undone. Its folders, deployments, and session records are deleted with it.
:::

Only inactive projects can be purged.

1. [Delete the deployments](admin_deployments.md#admin-delete-a-deployment) and [terminate the sessions](admin_sessions.md#terminate-any-session) of the project, and wait until all of them have ended. To find the sessions, filter by project. The purge is refused while a session of the project is still running, also a session of a deployment, or while a deployment is still being deleted. If the project has had deployments, the purge can still be refused because of the records they left. Nothing is deleted then, and you can leave the project inactive.
2. Open the **Inactive** list and click **Purge** (trash icon) next to the project's name.
3. Type the project name and click **Purge**.
