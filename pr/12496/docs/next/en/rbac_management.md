---
navTitle: RBAC Management
---

<a id="rbac-management"></a>

# RBAC Management

Allow selected users to do more than ordinary users can, without making them superadmins. You do this with roles (role-based access control). Only superadmins can open this page. In the admin console, click **RBAC Management** in the sidebar.

![](images/rbac_role_list_page.webp)

A role consists of three things:

- a scope: one domain, project or user the role is valid for (a domain is the largest unit and contains projects and users),
- permissions: what may be done there, for example create folders,
- the users who have the role.

To let a user manage a project, you do not need to create a role. Use [Set Project Admin](admin_projects.md#set-project-admin).

<a id="system-vs-custom-roles"></a>

## System roles and custom roles

The column **Source** on the **Roles** tab shows where a role comes from. One system role, whose name starts with `public_member`, is given to all users. Its scope is not a domain, project or user, but everything the server makes available to all users.

| | **System** | **Custom** |
|---|---|---|
| Created | Automatically, from a [role preset](#role-presets) | By a superadmin |
| Name, description, auto assign | Fixed | Can be edited |
| Permissions | Changed in the preset | Can be edited |
| Users | Can be added and revoked, except for the [admin role of a project](#system-roles-and-assignment-restrictions) | Can be added and revoked |
| Deactivate, delete | Not possible | Possible |

<a id="create-a-role"></a>

## Create a role

A new role has no permissions and no users. You add both after you have created it.

1. On the **Roles** tab, click **Create Role**.
2. Enter a **Role Name** that no other role has, and a **Description** if you like.
3. To give the role to everyone who joins its scope from now on, select **Enable** under **Auto Assign**.
4. In **Scope Type**, select domain, project or user. With a user, the role is valid for what belongs to that user; this is not the person who gets the role. You cannot change the scope later; for another scope, create another role.
5. In **Target**, select the project or the user. For a domain, this field is missing, and the role belongs to the current domain, which is the domain of your account.
6. Click **OK**.

![](images/rbac_create_role_modal.webp)

Next, [set the permissions](#manage-permissions) and [add users](#add-users-to-a-role).

<a id="manage-permissions"></a>
<a id="view-role-scopes"></a>

## Set the permissions of a role

1. On the **Roles** tab, click the name of the role.
2. On the **Permissions** tab, select what the role allows. Each row is a type of object. The box under **Read** lets users see it; the boxes under **Write** let them create, change or delete it. No box includes another, so select **Read** too if users must see what they change.
3. Click **Save**.

![](images/rbac_permissions_tab.webp)

The permissions are valid only in the scope of the role. A box you cannot select is not available for that type.

For a system role, the tab is read-only. Click **View Presets** to go to the preset it was made from.

<a id="permission-examples"></a>

### Examples

By default, members of a project can already create folders, sessions and deployments in it. They need no extra role for that.

| Goal | Scope of the role | Row | Boxes |
|---|---|---|---|
| Answer folder invitations sent to a project | Project | **Entity Share** | **Read**, **Update** |
| See all sessions of a domain | Domain | **Session** | **Read** |
| Manage the deployments of a domain | Domain | **Deployment** | **Read**, **Create**, **Update** |

In the WebUI, the **Sessions** and **Deployments** pages still show only the user's own sessions and deployments. The two roles for a domain work through the API and the command-line client.

<a id="manage-user-assignments"></a>

## Give a role to users

<a id="add-users-to-a-role"></a>

### Add users

1. On the **Roles** tab, click the name of the role.
2. On the **Role Assignments** tab, click **Add User**.
3. Search for the users and select them.
4. Click **Add**.

![](images/rbac_add_user_modal.webp)

Users who already have the role are skipped. If some users could not be added, a list shows them with the reason. They stay selected, so you can click **Add** again.

The role takes effect at once. If a menu or button is still missing for the user, they reload the page. With a role of a project, users also become members of the project, so only users of the project's domain can be added.

<a id="revoke-users-from-a-role"></a>

### Take the role away

1. On the **Role Assignments** tab, click the trash icon next to the user. For several users, select them and click the trash icon above the table.
2. Check the names and click **Revoke User**.

![=520px](images/rbac_revoke_confirm_modal.webp)

The user loses the permissions of this role at once. The role itself and its other users stay as they are. To take the user out of a project as well, change **Projects** of the [user](admin_users.md#create-and-update-users).

<a id="system-roles-and-assignment-restrictions"></a>
<a id="grant-project-admin"></a>

### Admin roles of projects

The admin role of a project is a system role. Here you can see who has it, but you cannot add or revoke users. Do that on the **Projects** page with [Set Project Admin](admin_projects.md#set-project-admin).

![=800px](images/rbac_system_role_assignments_readonly.webp)

<a id="edit-a-role"></a>

## Edit a role

You can change the name, the description and **Auto Assign** of a custom role.

1. On the **Roles** tab, click the name of the role.
2. Click **Edit Role**, the pencil icon at the top.
3. Change the fields and click **OK**.

<a id="deactivate-activate-purge-role"></a>

## Deactivate or delete a role

To stop a role from being used, click **Deactivate** in its row and confirm. Its users lose the permissions of the role at once, and the role moves to the **Inactive** list. There, **Activate** brings it back with the same users and permissions, as long as no [retention policy](admin_maintenance.md#data-retention) has deleted it. System roles cannot be deactivated or deleted: **Deactivate** in their row ends with an error.

Only an inactive role can be deleted.

:::danger
A deleted role cannot be restored.
:::

1. On the **Roles** tab, select **Inactive**.
2. In the row of the role, click **Purge Role**.
3. Type the name of the role and confirm.

<a id="role-presets"></a>

## Change the permissions of system roles

The **Presets** tab lists the templates from which Backend.AI creates system roles. You can change their permissions, but you cannot create or delete a preset here.

:::warning
A change applies to every system role that was made from the preset.
:::

1. On the **Presets** tab, click the name of the preset.
2. Select or clear the boxes.
3. Click **Save**.

![](images/rbac_preset_detail_drawer.webp)

<a id="role-list"></a>
<a id="view-role-details"></a>

## Find a role

The **Roles** tab shows the active roles. For the others, select **Inactive**. To narrow the list, filter by **Role Name** (a part of the name is enough), **Source** or **Scope Type**. **Assigned User** finds the roles that a certain user has, and **Scope ID** finds the roles for exactly one domain, project or user.

For a system role, the column **Role Preset** shows the preset it was made from. Click the name of a role to see its details, permissions and users.
