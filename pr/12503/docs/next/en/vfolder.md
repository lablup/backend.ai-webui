---
navTitle: Storage Folders
---

<a id="vfolders"></a>

# Handling Data & Storage Folders


Backend.AI supports dedicated storage to preserve user's files. Since the files
and directories of a compute session are deleted upon session termination, it is
recommended to save them in a storage folder. List of storage folders can be
found by selecting the Data page on the sidebar. You can see the information
such as the folder name and the storage host where the folder is located
(**Host**).


![](images/data_page.webp)

All storage folders belong to a project. Each user has a personal project that
only they use, and folders for personal use are project folders in that
personal project.

The personal project appears as **My Project** in the project selector in the
top bar. On the Data page, a switch sets which folders are listed. It has the
following options:

- **All** (default): Folders of the current project and of your personal project, including folders shared with either of them.
- **Current Project**: Only folders of the project selected in the top bar and folders shared with that project.
- **My Project**: Only folders of your personal project and folders others shared with you.

The switch is not shown when your personal project is selected in the top bar or
when you have no personal project. In that case, only the folders of the current
project and the folders shared with it are listed.

The **Project** column shows the project each folder belongs to. An **Invited**
label next to the name marks a folder shared from another project.

When a storage host supports quotas, click the icon in the **Host** column title
to open **Quota per storage volume** and check the quota of a storage host. The
limits of a single folder are shown as **Max Size** and **Max Files** in the
**Metadata** tab of the folder explorer.

<a id="create-storage-folder"></a>
<a id="create_storage_folder"></a>

## Create storage folder


To create a new folder, click `Create Folder` on the Data page. Fill in the fields in
the creation dialog as follows:

![=650px](images/vfolder_create_modal.webp)

The meaning of each field in the creation dialog is as follows.

- **Target Project**: Select the project to create the folder in: **Current Project** (shown with the project name) or **My Project**. Other members of the project can see a folder created in the current project, while a folder in **My Project** is visible only to you and the people you share it with.
- **Folder name**: The name of the folder (up to 64 characters). Only letters, numbers, hyphens (`-`), underscores (`_`), and dots (`.`) are allowed, and it cannot start with a dot (`.`).
- **Usage Mode**: Set the purpose of the folder.

   * General: Defines a folder for storing various data in a general-purpose manner.
   * Models: Defines a folder specialized for model serving and management. If this mode is selected, it is also possible to toggle the folder's copy availability.

- **Location**: Select the storage host where the folder will be created. If there are multiple hosts, choose one. An indicator will show if there is enough available space.
- **Cloneable**: Shown only when you select usage mode to "Model". Select whether the vfolder you are creating should be cloneable.
- **Auto-mount settings**: Turn this on to mount the folder into every session created in the project — or, for a folder created in **My Project**, into every session you create in any project. Set the **Mount path** where the folder is mounted in the session container (for example `/home/work/datasets`), the **Subpath** inside the folder to mount, and the **Mount permission**.

When you create a folder in the current project, a confirmation asks whether to create it there, because other members of the project can see it. Check **Don't ask again** to skip this confirmation next time.

A new folder's **Default mount permission** is **Read only**. To change it, click **Edit** in the **Folder Info** section of the folder's Share Folder modal (see [Adjust permission for shared folders](share_vfolder.md#adjust-permission-for-shared-folders)).

:::note
To create a folder for yourself only, select **My Project** as the **Target Project**. If the field is not shown, the folder is created in the project selected in the top bar.

If you do not have permission to create folders in the current project, a warning appears and **Create** is disabled. If the **Target Project** field is shown, select **My Project** to create the folder there instead.
:::

The folders created here can be [mounted](mount_vfolder.md#session-mounts) when creating a compute session. Folders are mounted
under the user's default working directory, `/home/work/`, and the file stored in the mounted
directory will not be deleted when the compute session is terminated.
(If you delete the folder, the file will also be deleted.)

<a id="explore-folder"></a>

## Explore folder


Click the folder name to open the folder explorer and view the contents of the folder.

![](images/click_folder_name.webp)

The folder explorer uses a two-panel layout:

- **Left panel**: File browser showing the directory tree and file list for the storage folder.
- **Right panel**: Additional information and logs, organized into two tabs:
  * **Metadata**: Folder description and properties (previously shown as a side panel).
  * **Audit Log**: A chronological record of operations performed on this folder.

On wide (xl) screens a draggable divider separates the two panels so you can resize them to suit your workflow. On narrow screens the panels stack vertically.

![](images/folder_explorer.webp)

![](images/split_panel_folder_explorer.webp)

### File operations

Inside the left panel you can see all directories and files in the folder. Click a directory name in the **Name** column to navigate into it. The actions for each row sit in the **Name** column, next to the item's name: click **Download** to download a file or directory, **Delete** to delete it, or the pencil (**Rename**) button beside the name to rename it in place. When the column is too narrow to show every button, the remaining actions move into the **More actions** (⋮) menu on the same row. For more detailed file operations, you can mount this folder when creating a compute session and then use a service like Terminal or Jupyter Notebook.

You can create a new folder on the current path with the **Create Folder** button, or upload a local file or folder with the **Upload** button. The **Create File** button creates an empty file on the current path. To delete or download several items at once, select their checkboxes; the selected items are downloaded as a single zip file. All of these file operations can also be performed using the above-described method of mounting folders into a compute session.

:::warning
The **Upload** button (and drag-and-drop upload) is **disabled** unless you have
**both** the `upload-file` permission on the storage host that hosts this folder
**and** write permission on the folder itself. If either grant is missing, the
button remains visible but is greyed out, and tooltips explain that uploads are
not permitted.

`upload-file` is a host-level capability granted through domain-level
permissions, project-level permissions, or your keypair resource policy — you
receive it if **any one** of these grants it for the storage host. If the button
is disabled, ask your administrator to grant you `upload-file` permission for
the host that stores this folder. You can identify which host the folder lives
on from the **Host** column in the folder list or from the **Metadata** tab of
the folder explorer.
:::

![](images/vfolder_upload_disabled.webp)

The maximum length of a file or directory name inside a folder depends on the host file system, but it usually cannot exceed 255 characters.

:::note
To ensure smooth performance, the screen limits the maximum number of files that can be displayed when a
directory contains an excessive number of files. If a folder contains a large number of files, some may
not be shown on the screen. In such cases, please use the terminal or other applications to view all files
in the directory.
:::

### Edit text files

You can edit text files directly in the folder explorer. Click the folder name to open the file explorer, then open the **More actions** (⋮) menu on the text file's row in the **Name** column and select **Edit File**.

![](images/folder_explorer_edit_button.webp)

The text file editor opens in a modal with a code editor interface. The editor automatically detects the file type based on the file extension and applies appropriate syntax highlighting (e.g., Python, JavaScript, Markdown). The modal title displays the file name and size.

![](images/text_file_editor_modal.webp)

The editor supports both light and dark themes matching your UI preferences. You can edit the file content, then click **Save** to upload the modified file, or **Cancel** to discard changes.

:::note
Saving from the editor uploads the modified file, so the **Edit File** action requires **both** permission to create and update content in this storage folder (granted via folder sharing permission or your role on the folder) **and** the upload and modify permissions on the storage host that hosts it. If either grant is missing, the action is unavailable. Files larger than 1 MB cannot be edited. If the file fails to load, an error message will be displayed.
:::

### Audit log tab

The **Audit Log** tab in the right panel shows a chronological list of all operations performed on this storage folder (create, update, delete events, and more).

![](images/vfolder_audit_log_tab.webp)
<!-- TODO: Capture screenshot showing the Client IP column (FR-3661) -->

The audit log shows the following columns, in order:

- **Time**: When the operation occurred.
- **Action**: The name of the action that wrote the record.
- **Operation**: The type of action (for example, create, update, or delete).
- **Result**: The outcome of the operation: **Success**, **Failed** (shown in red), **Denied**, **Running**, or **Unknown**.
- **Description**: The error or denial details, shown only when the result is **Failed** or **Denied**; other rows show `-`.
- **Duration**: How long the operation took.
- **Triggered By**: The user who performed the operation, shown in "email (id)" format.
- **Client IP**: The IP address the operation was requested from, shown exactly as the server reports it. It may be partially masked by the administrator's client IP masking policy, or `-` when it was not recorded.

You can filter the log by **Time**, **Action**, **Operation**, **Result**, and **Triggered By**.

## Rename folder


If you have permission to rename the storage folder, click the folder name to
open the folder explorer and click the **Edit** button next to the folder name
at the top of the explorer.

![](images/rename_vfolder.webp)

## Delete folder


If you have permission to delete the storage folder, you can send the folder to the `Trash`
tab by clicking the `trash bin` button. When you move a folder to the Trash tab, it is marked as delete-pending.
The button is unavailable and reports *"No delete permission"* when you do not have delete permission on that folder — for example, a shared or project folder you are not allowed to delete.

![](images/move_to_trash.webp)

### Delete several folders at once

Select the checkboxes of the folders you want to remove. A selection summary
(`{count} selected`) and a trash bin button appear above the folder list. Click
the trash bin button to open the **Move to trash bin** confirmation for the
whole selection.

![=520px](images/vfolder_bulk_move_to_trash.webp)

If the selection contains folders you are not allowed to delete, the modal lists
them in an alert titled *"The following folder(s) without delete permission will
be excluded."* Check the list before proceeding with the deletion: only the
remaining folders move to the Trash tab, and the confirmation message below the
alert counts just the folders that are actually moved.

If some of the selected folders still cannot be deleted, the folders that can be
deleted are moved to the Trash tab as usual, and a failure dialog lists each
folder that failed with the reason in the **Error Message** column.

### Restore or permanently delete

In this status, you can restore the folder by clicking the restore button on the folder's row in the **Name** column. If you want to permanently delete the folder,
please click the `trash bin` button on the same row. Once permanent deletion has actually started, the folder can no longer be restored or deleted again: both buttons on its row become unavailable and report *"Deletion has already started for this folder."*

![](images/vfolder_trash_list.webp)

A confirmation modal will appear asking you to type the folder name. Once you enter the folder name correctly, the **Delete forever** button becomes active. Click it to permanently delete the folder.

You can also select several folders in the Trash tab and restore or permanently delete them at once. When you permanently delete several folders, type `Delete` instead of a folder name to confirm.

![=520px](images/vfolder_delete_dialog.webp)

:::warning[Cascading model card deletion]
If the folder you are deleting is associated with a **model card**, the
confirmation modal additionally surfaces the option *"Also delete the
associated model folder"* with the warning *"Deleting the associated model
folder will also delete every model card that uses it."* Proceeding with the
deletion permanently removes every model card backed by this storage folder —
not just the folder's files. Review the listed model cards before confirming;
this action cannot be undone.
:::

![](images/vfolder_cascading_delete_warning.webp)

## Pipeline folders

Pipeline folders are created automatically when you run a pipeline in FastTrack.
When a pipeline is created, a new folder is created and mounted under `/pipeline`
for each instance of work (computing session). To list these folders, set the
**Usage Mode** filter on the Data page to **Pipeline**.

<a id="models"></a>

## Models


Model folders hold the data needed for [model serving](deployment.md#model-serving), including input data and training data.
To list them, set the **Usage Mode** filter on the Data page to **Models**. This value is available when model folders are enabled.

![](images/models.webp)

Click the `Deploy as Service` button of a model folder to deploy it with a deployment preset, without a separate configuration file. For details, see [Quick deployment](deployment.md#quick-deploy).

If the current project has no resource group that sessions or deployments can use, the button is disabled. Resource groups used only for SFTP do not count.
