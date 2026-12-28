---
navTitle: Storage Hosts and Quotas
---

# Storage Hosts and Quotas

<a id="storages"></a>

## Storages

On the Storages tab, you can see what kind of mount volumes (usually NFS) exist.
Backend.AI provides per-user/per-project quota setting on storage that supports quota management.
By using this feature, admin can easily manage and monitor the exact amount of storage usage for each user and project based folder.

![](images/storage_list.webp)

To manage a storage host, click the storage host name in the Storages list. This opens the **Storage Host
Detail Drawer**, where capacity (quota) and folder permissions are configured.

<a id="storage-host-detail-drawer"></a>

### Storage host detail drawer

The Storage Host Detail Drawer is the single place to inspect and manage a
storage host. You can open it by clicking the host name in the Storages list. The
top displays basic information about the host, while the bottom provides tabs for
configuring folder permissions and capacity (quota).

![](images/storage_host_detail_drawer.webp)

The drawer contains the following tabs:

- **Project Folder Permissions**: View and manage which domains and projects can
  access the host's project folders. See the [Project Folder Permissions](#project-folder-permission) section below.
- **User Folder Permissions**: View and manage the permissions that apply to user
  folders on the host. User folder permissions are determined by the keypair
  resource policy linked to a user's main access key.
- **Capacity**: Configure per-user and per-project storage quotas. For a storage host that does not
  support quotas, this tab only shows a message that says so.

<a id="project-folder-permission"></a>

### Project folder permissions

The **Project Folder Permissions** tab of the [Storage Host Detail Drawer](#storage-host-detail-drawer) lets administrators view and manage the permissions of the project folders created on the selected storage host.

![](images/project_folder_permission_tab.webp)
<!-- TODO: Capture screenshot of project_folder_permission_tab.webp — Project Folder Permissions tab with the tri-state effective-permission indicators -->

Project folder permissions consist of permissions for the current domain and permissions for the projects under that domain.

In the Backend.AI structure, a project belongs under a specific domain. Therefore, the storage permissions set on a project inherit the domain's permissions by default.

To change the permissions of one domain, project, or keypair resource policy, click the **Edit Permissions** action in its row. The modal opens with the current permissions selected.

In the Projects table, you can also edit several projects at once: select them with the row checkboxes and click **Edit Permissions**. When more than one project is selected, the modal opens with all permissions selected, and saving overwrites the permissions of every selected project with exactly the set you choose.

<a id="user-folder-permission"></a>

### User folder permissions

User folder permissions are the permissions configured in the keypair resource policy. To narrow the list
to one person, add a **User** condition in the filter bar above the table: the value is a searchable
dropdown of user accounts rather than a free-text box, so you pick the account instead of typing an
address. Only the keypair resource policies assigned to that user's keypairs are then shown, and the
resulting filter tag displays the user's email address. The **Assigned Keypairs** column then lists the
user's keypairs that use each policy, with the main access key marked at the top. Picking another user replaces the existing
condition instead of adding a second one.

![](images/user_folder_permission_tab.webp)
<!-- TODO: Capture screenshot of user_folder_permission_tab.webp — User Folder Permissions tab with the user selector and the Assigned Keypair column. -->

<a id="quota-settings"></a>

### Quota settings

Please note that quota setting is only available in storage that provides quota setting
(e.g. XFS, CephFS, NetApp, Purestorage, etc.). The usage of the storage host is shown at the top
of the drawer, whether or not the host supports quotas.

<a id="set-user-quota"></a>

### Set user quota

In Backend.AI, there are two types of vfolders created by user and admin(project). In this section,
we would like to show how to check current quota setting per-user and how to configure it.
First, on the Capacity tab, make sure the active sub-tab of the Quota Settings panel is `For User`. Then, select user you desire to
check and edit the quota. You can see the quota id that corresponds to user's id and the configuration already set
in the table, if you already set the quota.

![](images/per_user_quota.webp)
<!-- TODO: Re-capture per_user_quota.webp — needs update. -->

Click the Edit button in the Quota Scope ID column to open the modal for configuring the quota.

![](images/quota_settings_panel.webp)
<!-- TODO: Re-capture quota_settings_panel.webp — needs update. -->

<a id="set-project-quota"></a>

### Set project quota

Setting a quota on project-folder is similar to setting a user quota. The only difference is that you
set the active sub-tab of the Quota Settings panel to `For Project` and then select the project, as in
the picture below. The rest are the same.

![](images/per_project_quota.webp)
<!-- TODO: Re-capture per_project_quota.webp — needs update. -->

<a id="unset-quota"></a>

### Unset quota

You can also unset the quota. Click the `Unset` button in the Quota Scope ID column and confirm. The quota
setting is deleted, and the user or project uses the default quota again. The default quota is the
**Max Folder Size** of the [user resource policy](admin_resource_policies.md#user-resource-policy) or the
[project resource policy](admin_resource_policies.md#project-resource-policy).

![](images/unset_quota.webp)
<!-- TODO: Re-capture unset_quota.webp — needs update. -->

:::note
If a user or project has no quota setting of its own, the **Max Folder Size** value in its resource policy
is used as the default value.
:::

<a id="admin-storage-folders"></a>

## Manage storage folders of all projects

Select **Data** from the admin sidebar menu to see the storage folders of every user and project in the cluster.
The Data page of the user console lists only the folders you can access in your projects.

The folders are listed in the **Active**, **Trash**, and **Permanently Deleted** tabs. To find a folder, use the
property filter, for example with **Name**, **Location**, or **Status**. You can move folders to the trash,
and restore or permanently delete the folders in the trash. For what each action does, refer to the
[Data page](vfolder.md#vfolders) chapter.

You cannot create a deployment from this page. Use the Data page of the project instead.
