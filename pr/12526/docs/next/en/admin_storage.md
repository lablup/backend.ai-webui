---
navTitle: Storages
---

<a id="storages"></a>

# Storages

A storage host is a place where storage folders are kept. On this page you decide who can use a host, what they can do with the folders there, and how much space they get.

Only superadmins can open it: in the admin console, **Infrastructure** > **Resources**, tab **Storages**.

<a id="storage-host-detail-drawer"></a>

## Open a storage host

On the **Storages** tab, click the name of a host. **Storage Host Info** opens with the usage of the host at the top and three tabs below.

![](images/storage_host_detail_drawer.webp)

| Tab | Use it to |
|---|---|
| **Project Folder Permissions** | Choose which domains and projects can use the host for project folders |
| **User Folder Permissions** | Choose what users can do with their own folders on the host |
| **Capacity** | Limit the space of one user or project |

<a id="storage-permissions"></a>

## What the permissions mean

| Permission | What it allows on this host |
|---|---|
| **Create**, **Modify**, **Delete** | Create, change and delete folders |
| **Mount** | Mount folders in sessions |
| **Download**, **Upload** | Download and upload files |
| **Invite** | Invite others to a user folder |
| **Set Permission** | Set the permission of single users on a project folder |

If **Mount** is on and **Download** or **Upload** is off, users cannot transfer files in that direction on the **Data** page. They can still read and change the files in a session. The dialog asks you to confirm this combination.

<a id="project-folder-permission"></a>

## Set the permissions for project folders

In a project folder, permissions come from the domain, from projects, and from the [keypair resource policy](admin_resource_policies.md#keypair-resource-policy) of the user's [main access key](admin_users.md#create-and-update-users). To take a permission away, remove it everywhere it is granted: in the domain, in the projects the user belongs to, and in that policy. **Create** is different: only the domain and the project of the new folder count. The permissions of the domain and the projects also apply to users' own folders.

![](images/project_folder_permission_tab.webp)

1. Open the **Project Folder Permissions** tab. It shows only your current domain and its projects. To change another domain, log in with a superadmin account of that domain.
2. Click **Edit Permissions** next to the domain or a project.
3. Select the permissions.
4. Click **Save**.

In the **Projects** table, the marks show where a permission comes from: **Set on project** or **Inherited from domain**. If both grant it, you see only **Set on project**. The table also lists the personal project of each user, named after the user.

To give several projects the same permissions, select them and click **Edit Permissions**. You can select only projects that are on the same page of the list.

:::warning
For several projects, the dialog starts with everything selected. Saving replaces the permissions of all of them.
:::

<a id="user-folder-permission"></a>

## Set the permissions for user folders

For their own folders, users have every permission that at least one of these grants:

- the [keypair resource policy](admin_resource_policies.md#keypair-resource-policy) of their [main access key](admin_users.md#create-and-update-users)
- their domain
- a project they belong to

This tab changes the keypair resource policies. To take a permission away, remove it everywhere it is granted. You change the permissions of the domain and the projects on the **Project Folder Permissions** tab. They apply to project folders too.

![](images/user_folder_permission_tab.webp)

1. Open the **User Folder Permissions** tab.
2. To find the policy of one person, add a filter on **User**. The filter offers only users of your current domain. **Assigned Keypairs** then shows which keypairs of this person use each policy, with the main access key first.
3. Click **Edit Permissions** next to the policy.
4. Select the permissions.
5. Click **Save**.

The change applies to everyone with that policy, in project folders too. To change one person only, [create another policy](admin_resource_policies.md#create-a-resource-policy) and assign it to that person's main access key.

<a id="quota-settings"></a>

## Limit the space of a user or project

A quota works only on storage that supports it, such as XFS, CephFS, NetApp or VAST. On other hosts, the **Capacity** tab says that quotas are not supported. On WEKA, you can change a quota but not set one where there is none. On Hammerspace, **Edit** and **Unset** change nothing, although a success message appears.

When the first folder of a project is created on a host, the **Max Folder Size** of the [project policy](admin_resource_policies.md#project-resource-policy) becomes the limit there. The limit is for all its folders together. This is also true for the personal project of a user and the folders created there on the **Data** page. For folders created by importing a GitHub or GitLab repository, or through the API without naming a project, the [user policy](admin_resource_policies.md#user-resource-policy) sets the limit. They also appear in **My Project**. If the first folder is made by cloning another folder, the policy sets no limit. A later change of the policy does not change the limit either. To set or change a limit, set a quota here. On storage without quota support, there is no limit.

<a id="set-user-quota"></a>
<a id="set-project-quota"></a>

### Set a quota

1. Open the **Capacity** tab.
2. Choose **For Project**, also for folders that a user created in **My Project** on the **Data** page. **For User** is for folders created by importing a GitHub or GitLab repository, or through the API by cloning a folder or creating one without naming a project. It is also for users' own folders from before server version 26.10.
3. Choose the project or user. The personal project of a user is named after the user. The list of users has only those of your current domain.
4. Click **Edit** next to the quota scope ID. **Quota Settings** opens.
5. Enter the **Hard Limit** in GB (10⁹ bytes). At the limit, no more data can be written. Files that are already there stay, even if you set less than is in use.
6. Click **OK**.

![](images/per_user_quota.webp)

<a id="unset-quota"></a>

### Remove a quota

1. On the **Capacity** tab, choose the user or project.
2. Click **Unset** next to the quota scope ID and confirm.

The user or project then has no limit on this host. The **Max Folder Size** of the policy does not come back. If you still need a limit, change it with **Edit** instead of **Unset**. On WEKA, you cannot set a quota again after **Unset**. On some storage, such as XFS and NetApp, a quota cannot be removed and **Unset** shows an error. Set a larger **Hard Limit** there instead.

<a id="admin-storage-folders"></a>

## Manage the folders of all users and projects

**Data** in the **Operations** group of the admin console lists every storage folder of the cluster. The **Data** page of the user console shows only the folders you can use yourself.

- To find a folder, choose the usage mode, such as **General** or **Models**, or add a filter, for example on **Name**, **Location** or **Status**.
- To delete a folder, move it to the trash first. **Restore** and **Delete** are then on the **Trash** tab. A folder that you delete there cannot be restored. The [Data page](vfolder.md#vfolders) describes these steps.
- **Create Folder** always creates a project folder here, so you choose the project in the dialog.
- You cannot deploy a model from this list. To deploy one, use the **Data** page of the project that the folder belongs to.
