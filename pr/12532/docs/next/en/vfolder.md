---
navTitle: Data
---

<a id="vfolders"></a>

# Data

Keep your files in a storage folder, because everything else in a session is deleted when the session ends. To use a folder in a session, [mount it](mount_vfolder.md#session-mounts) when you start the session.

The **Data** page lists the folders you can use.

![](images/data_page.webp)

<a id="find-a-folder"></a>

## Find a folder

Every folder belongs to a project. Folders for your own use belong to your personal project, which the project selector in the top bar calls **My Project**. Switch between projects above the list:

- **All**: the folders of the current project and of **My Project**, and the folders shared with either of them.
- **Current Project**: the folders of the project selected in the top bar, and the folders shared with that project.
- **My Project**: your own folders, and the folders other people shared with you.

The switch is not shown when **My Project** is selected in the top bar or when you have no personal project. The list then shows the current project only.

The **Project** column shows where a folder belongs. **Invited** next to the project marks a folder that was shared with you and belongs to neither the current project nor **My Project**.

You can also filter by name, **Status**, **Location**, **Usage Mode**, **Cloneable** and **Auto-mount**. Two values of **Usage Mode** mark special folders:
- <a id="models"></a>**Models**: folders with the files of a model. To deploy one, click **Deploy as Service** next to its name and follow [Quick deployment](deployment.md#quick-deploy). The button is disabled if the current project has no resource group for sessions or deployments. The value is shown only if your administrator has enabled model folders.
- <a id="pipeline-folders"></a>**Pipeline**: folders that FastTrack creates when you run a pipeline. Each task of the pipeline gets its own folder, mounted under `/pipeline`. **Move to trash bin** next to their name is disabled. When you delete several folders at once, do not select them: they are not left out, and go to the trash with the others. The value is shown only if your server uses FastTrack.

To see how much space is left on a storage host that supports quotas, click the icon in the title of the **Host** column. **Quota per storage volume** shows it. For the limits of one folder, open the folder and see **Max Size** and **Max Files** in the **Metadata** tab.

<a id="create-storage-folder"></a>
<a id="create_storage_folder"></a>

## Create a storage folder

:::warning
In a project folder, every member of the project can by default change and delete the files in the folder explorer, and delete the folder itself. For files that others must not touch, create the folder in **My Project**.
:::

1. On the **Data** page, click **Create Folder**.
2. Under **Target Project**, select who the folder is for.
   - **Current Project**: every member of the project can open and mount it. In sessions, the other members can only read it at first, and you can also write.
   - **My Project**: only you, the people you [share it with](share_vfolder.md#share-storage-folders-with-other-users) and administrators can see it.
3. Enter a **Folder name** of up to 64 characters. Use letters, numbers, hyphens (`-`), underscores (`_`) and dots (`.`). The name cannot start with a dot.
4. Fill in the other fields if you need them.
5. Click **Create**. If you are asked whether the other members of the project may see the folder, click **Create** again.

![=650px](images/vfolder_create_modal.webp)

If **Target Project** is not shown, the folder is created in the project selected in the top bar. If you are not allowed to create folders in the current project, an error appears under **Target Project** and no folder is created. Select **My Project** instead.

| Field | What it does |
|---|---|
| **Usage Mode** | **General** is for any data. **Models** is for the files of a model that you want to deploy. You cannot change this later. |
| **Location** | The storage host that keeps the folder. The indicator shows whether it has enough free space. |
| **Cloneable** | Whether the folder can be copied. Shown only for **Models**. |
| **Auto-mount settings** | Mounts the folder in new sessions, so that you do not have to select it. You need permission to set auto-mounts in the target project. See [Auto-mounted folders](mount_vfolder.md#automount-folder). |

A new folder's **Default mount permission** is **Read only**: the people you share it with can read it in their sessions but not write to it. To change this, see [Change permissions](share_vfolder.md#adjust-permission-for-shared-folders).

<a id="explore-folder"></a>

## Work with the files in a folder

On the **Data** page, click the folder's name. The folder explorer opens, with the files on one side and the **Metadata** and **Audit Log** tabs on the other.

![](images/folder_explorer.webp)

To transfer many files or large ones, use [FileBrowser or SFTP](folder_transfer.md#transfer-files).

<a id="file-operations"></a>

### Upload, download, rename or delete files

:::danger
Deleted files cannot be restored. The **Trash** tab on the **Data** page is only for whole folders.
:::

- To upload, click **Upload** and choose **Upload Files** or **Upload Folder**, or drop files on the list. If an item with the same name exists, you choose whether to overwrite it.
- To make a new directory or an empty file, click **Create Folder** or **Create File**. A name can have up to 255 characters.
- To download, rename or delete an item, use the buttons next to its name. When space is short, some of them are in **More actions** (⋮).
- To delete or download several items at once, select their checkboxes. They are downloaded as one zip file.

**Upload**, **Create Folder** and **Create File** are disabled if you may not write to the folder. You also need permissions on its storage host: `upload-file` for **Upload**, `create-vfolder` and `modify-vfolder` for **Create Folder**, and `create-vfolder` and `upload-file` for **Create File**. If someone shared the folder with you, ask them for write permission. For a project folder that you did not create, ask an admin of the project. Otherwise, ask your administrator for the missing permission and name the **Host** shown in the **Metadata** tab. It is enough if your domain, your project or your keypair resource policy grants it.

If a directory holds very many files, the list may not show all of them. To see them all, mount the folder in a session and use a terminal.

<a id="edit-text-files"></a>

### Edit text files

1. Next to the file's name, open **More actions** (⋮) and select **Edit File**.
2. Change the text.
3. Click **Save**. If you click **Cancel** after a change, you are asked whether to save it.

![](images/text_file_editor_modal.webp)

You can edit files of up to 1 MB. You need permission to add and change files in the folder, and to upload and modify files on its storage host.

The editor checks `model-definition.yaml`, `model-definition.yml`, `deployment-config.yaml` and `service-definition.toml` while you type, and lists the problems it finds. You can save such a file anyway after you confirm.

<a id="audit-log-tab"></a>

### See who changed a folder

Open the **Audit Log** tab. It lists what was done with the folder, by whom and with what result. You can filter the list by **Time**, **Action**, **Operation**, **Result** and **Triggered By**.

![](images/vfolder_audit_log_tab.webp)

| Column | Meaning |
|---|---|
| **Description** | Why the operation failed or was denied |
| **Triggered By** | The email address and ID of the user |
| **Client IP** | The address the request came from. Your administrator can choose to hide a part of it. |

<a id="rename-folder"></a>

## Rename a folder

1. On the **Data** page, click the folder's name.
2. At the top of the folder explorer, click **Edit** (the pencil) next to the name.
3. Type the new name and press `Enter`.

The pencil is shown only if you have permission to update the folder. Someone you share a folder with can rename it if their **Permission** includes **Update**.

New sessions mount the folder under its new name. If your scripts contain the old path, correct it.

<a id="delete-folder"></a>

## Delete a folder

A deleted folder goes to the **Trash** tab first. You can restore it until it is deleted forever. By default, every member of the project can delete a project folder forever. To free the space its files take, [delete it permanently](#delete-a-folder-permanently).

1. On the **Data** page, click **Move to trash bin** next to the folder's name.
2. Click **Confirm**.

The button is disabled if you do not have permission to delete the folder. If a session still uses the folder, a notification says that the folder cannot be deleted. Click **See Details** to find the session under **Mounted Sessions**, and [terminate it](session_page.md#delete_session) first. If it is someone else's session, ask them or your administrator to terminate it.

<a id="delete-several-folders-at-once"></a>

### Delete several folders at once

1. Select the checkboxes of the folders.
2. Above the list, click **Move to trash bin**.
3. Check the dialog. It names the folders that you may not delete, and these stay where they are. It does not leave out [pipeline folders](#pipeline-folders), so do not select them.
4. Click **Delete**. The folders move to the **Trash** tab.

If some folders cannot be deleted, a dialog lists them with the reason under **Error Message**. The others are in the **Trash** tab.

<a id="restore-or-permanently-delete"></a>

### Restore a folder

1. In the **Trash** tab, click **Restore** next to the folder's name. For several folders, select their checkboxes and click **Restore** above the list. For a [pipeline folder](#pipeline-folders), the button next to the name is disabled.
2. Click **Confirm**, or **Restore** if you selected several folders.

<a id="delete-a-folder-permanently"></a>

### Delete a folder permanently

:::danger
**Delete forever** removes the folder and all its files. Nobody can restore them.
:::

1. In the **Trash** tab, click **Delete** next to the folder's name. For several folders, select their checkboxes and click **Delete** above the list.
2. Type the folder's name. For several folders, type `Delete`.
3. Click **Delete forever**.

![=520px](images/vfolder_delete_dialog.webp)

The deletion is refused while a session, an active deployment or a model card uses the folder. [Terminate the session](session_page.md#delete_session), [delete the deployment](deployment_manage.md#deployment-detail-page), or ask your administrator to delete the model card. Then try again. Once the deletion has started, **Restore** and **Delete** are disabled.
