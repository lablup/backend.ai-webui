---
navTitle: Transfer Files
---

<a id="transfer-files"></a>

# Transfer files

Move files between your computer and a storage folder in one of three ways:

| You want to | Use |
|---|---|
| Transfer a few files | **Upload** and **Download** in the [folder explorer](vfolder.md#explore-folder) |
| Transfer whole directories, or move files between directories | FileBrowser |
| Transfer large files, or copy files with `scp` or `rsync` | The SFTP server |

FileBrowser and the SFTP server each run in a session of their own. Terminate the session when you are done.

<a id="using-filebrowser"></a>

## Use FileBrowser

[FileBrowser](https://filebrowser.org) manages the files of a storage folder in a browser window.

<a id="execute-filebrowser-from-folder-explorer-dialog"></a>

### Open FileBrowser from a folder

1. On the **Data** page, click the folder's name.
2. At the top right of the folder explorer, click **Execute filebrowser**. A session starts, and a notification shows its progress.
3. When the session is ready, click **Launch File browser** in the notification. FileBrowser opens in a new window and shows the folder.

![](images/filebrowser_with_new_window.webp)
<!-- TODO: Capture FileBrowser or SFTP screenshots on an operational server -->

To choose the resources of the session yourself, open the menu next to the button and select **Start with options**.

If you close the window, open it again from the session on the **Sessions** page.

If **Execute filebrowser** is disabled, point at it to see the reason. It needs:

- a resource group for sessions in the current project. Resource groups used only for SFTP do not count.
- permission for the current project to mount folders from the folder's storage host.
- an installed image that supports FileBrowser.

The session also needs enough free resources for that image.

<a id="create-a-compute-session-with-filebrowser-image"></a>

### Use FileBrowser with several folders

[Start a session](sessions_all.md#start-a-new-session) with an image that supports FileBrowser and mount the folders you need. FileBrowser then shows `/home/work`, with every folder mounted there. Files outside the mounted folders are lost when the session ends.

<a id="basic-usage-examples-of-filebrowser"></a>

### Upload and move files in FileBrowser

- To upload a directory with its subdirectories, click the upload button at the top right and choose **Folder**. You can also drop files and directories on the window.
- To move items, select them, click the arrow button at the top right, select the destination and click **Move**.

An upload to a folder that is mounted read-only fails with a server error. The [FileBrowser documentation](https://filebrowser.org) describes the other functions.

<a id="using-sftp-server"></a>

## Use the SFTP server

The SFTP server lets SSH and SFTP clients on your computer reach a storage folder.

Before you start, register your SSH public key in [SSH Keypair Management](my_account.md#user-ssh-keypair-management) in the user settings. You connect with the matching private key.

<a id="execute-sftp-server-from-folder-explorer-dialog-in-data-page"></a>

### Connect to a folder over SFTP

1. On the **Data** page, click the folder's name.
2. At the top right of the folder explorer, click **Run SFTP server**. A session starts, and a notification shows its progress. This session does not affect your resource usage.
3. Click **Run SFTP server** in the notification. **SSH / SFTP Connection** opens.
4. Connect with the **Host** and **Port** shown there, or copy a command from **Connection Example**.

:::warning
Copy your files into `/home/work/<folder name>`. Files in any other place are lost when the session ends.
:::

The number of these sessions is limited. A session that transfers nothing for some time may be terminated automatically. You find them under **Upload Sessions** on the **Sessions** page.

If **Run SFTP server** is disabled, point at it to see the reason. It needs:

- a resource group that you can see in the current project.
- permission for the current project to mount folders from the folder's storage host.
- a resource group for SFTP on that storage host, and an installed image for SFTP.

To connect to a session you already use for your work, see [SSH and SFTP for compute sessions](sftp_to_container.md#ssh-sftp-container).
