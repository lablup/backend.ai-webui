---
navTitle: Share Storage Folders
---

<a id="sharing-storage-folders-and-access-control"></a>

# Share storage folders

Share a folder so that another person, or everyone in another project, can open it and mount it in their sessions. You can share your own folders in **My Project**. A project folder can be shared only by an admin of the project or a superadmin, even if you created it.

Members of the project that owns a folder need no invitation. The **Project** column on the **Data** page shows which project that is. See [how to share with the members of a project](#share-project-storage-folders-with-project-members).

<a id="share-storage-folders-with-other-users"></a>

## Share a folder

1. On the **Data** page, click **Share** next to the folder's name. **Share Folder** opens.
2. Under **Invite User**, choose **Share with user** or **Share with project**.
3. Select who gets the folder.
   - For a person, search in **Email**. The list shows members of your projects. For anyone else, type the full address and select **Invite by e-mail**.
   - For a project, select it in **Project**. The list shows the other projects you belong to.
4. In **Permission**, select what the recipient can do with the folder and its files.
5. For a person selected from the list, select in **Mount Permission** how the folder is mounted in their sessions: **Read only** or **Read & Write**. You cannot set it for a project or for someone invited by email. They get the folder's **Default mount permission**.
6. Click **Invite**. The invitation waits in **Shared Users** as **Pending** until it is accepted. Tell the recipient [how to accept it](#accept-a-folder-invitation).

![=720px](images/send_vfolder_invitation.webp)

To keep someone from changing your files, select **Read only** in both **Permission** and **Mount Permission**. Before you invite a project or someone by email, [check that the folder's **Default mount permission**](#adjust-permission-for-shared-folders) is **Read only**.

| Permission | Allows |
|---|---|
| **Full access** | **Create**, **Read**, **Update**, **Soft delete** and **Hard delete** |
| **Read & write** | The same, without **Hard delete** |
| **Read only** | **Read**: open and download files |
| **Custom** | Only what you select |

**Create** covers uploading files and making folders. **Update** also lets the recipient rename the shared folder itself. **Soft delete** lets the recipient move the folder to the trash and delete files in it. Deleted files cannot be restored. **Hard delete** lets them delete the folder for good.

If the recipient already has the folder or an open invitation, you are asked whether to overwrite it.

<a id="accept-a-folder-invitation"></a>
<a id="pending-invitations"></a>

## Accept an invitation

1. In the project selector in the top bar, select **My Project**. For a folder shared with a project, select that project.
2. On the **Data** page, click **Pending invitations** above the list. It is shown only while an invitation waits. **Invited Folders** opens.
3. Check the sender and the permission, then click **Accept** or **Decline**. An accepted folder is in the list on the **Data** page, and you can select it when you start a session.

![=520px](images/invitation_accept.webp)

An invitation to a project is shown only to members who are allowed to answer for the project. If you do not see it, ask an admin of the project.

<a id="adjust-permission-for-shared-folders"></a>

## Change permissions

1. On the **Data** page, click **Share** next to the folder's name.
2. In **Shared Users**, change **Permission** or **Mount Permission** in the recipient's row. The change is saved at once.

For someone invited by email, you can change **Mount Permission** after they accept.

To change the **Default mount permission**, click **Edit** under **Folder Info** in the same dialog, select the permission and click **Save**. It applies to every recipient without a mount permission of their own. The folder's creator always gets read and write.

<a id="stop-sharing-a-folder"></a>

## Stop sharing

1. On the **Data** page, click **Share** next to the folder's name.
2. In **Shared Users**, click **Stop sharing** in the recipient's row. If the invitation is still **Pending**, click **Cancel invitation**.
3. Click **Confirm**.

A session of theirs that is already running can use the folder until it ends. If this is urgent, ask your administrator to terminate that session.

![=760px](images/modify_permission_and_stop_sharing.webp)

<a id="leave-a-shared-folder"></a>

## Leave a folder shared with you

:::warning
Leaving a folder that was shared with a project removes it for every member of that project. To get it back, someone has to share it with the project again.
:::

1. In the project selector in the top bar, select **My Project**. For a folder shared with a project, select that project.
2. On the **Data** page, click **Share** next to the folder's name. **Shared Folder Permission** opens.
3. Under **Controls**, click **Leave the shared folder**.
4. Confirm. For a folder shared with a project, type the folder's name first.

If the button is disabled, you do not have permission to leave the folder.

![=650px](images/leave_shared_folder.webp)

<a id="share-project-storage-folders-with-project-members"></a>

## Share with the members of a project

Create the folder in the project, and every member can open and mount it without an invitation. You need permission to create folders in that project.

:::warning
In a project folder, every member of the project can by default change and delete the files in the folder explorer, and delete the folder itself. For files that others must not touch, create the folder in **My Project** and share it as **Read only**.
:::

1. In the project selector in the top bar, select the project.
2. [Create a storage folder](vfolder.md#create-storage-folder). Under **Target Project**, select **Current Project**.

At first, the other members can only read the folder in their sessions. To let them write, a project admin or a superadmin sets the **Default mount permission** to **Read & Write** as in [Change permissions](#adjust-permission-for-shared-folders). For a **Models** folder, **Read & Write** cannot be selected there, so it stays read-only for the other members.

To mount the folder in every session of the project, turn on **Auto-mount settings** when you create the folder. See [Auto-mounted folders](mount_vfolder.md#automount-folder).
