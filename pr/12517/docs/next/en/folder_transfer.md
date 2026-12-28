---
navTitle: Transfer Files
---

<a id="transfer-files"></a>

# Transfer files

Move files between your computer and a storage folder in one of three ways:

| You want to | Use |
|---|---|
| Transfer a few files, or a directory | **Upload** and **Download** in the [folder explorer](vfolder.md#explore-folder) |
| Move files between directories, or work with several folders at once | FileBrowser |
| Transfer many files or large ones, or copy files with `scp` or `rsync` | The SFTP server |

FileBrowser and the SFTP server each run in a session of their own. Closing the window does not end the session. [Terminate it](session_page.md#delete_session) when you are done.

An upload in the folder explorer stops when you close or reload the page, and starts from the beginning the next time.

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

Even when the button is enabled, the session does not start until there are enough free resources for that image.

If something in this list is missing, select another project in the top bar or ask your administrator.

<a id="create-a-compute-session-with-filebrowser-image"></a>

### Use FileBrowser with several folders

1. [Start a session](sessions_all.md#start-a-new-session) with the **FileBrowser** image or another image that supports it, and mount the folders you need.
2. When the session is ready, open **FileBrowser** from the [app launcher](session_apps.md#use_session).

FileBrowser shows `/home/work`, with every folder mounted there. Files outside the mounted folders are lost when the session ends.

<a id="basic-usage-examples-of-filebrowser"></a>

### Upload and move files in FileBrowser

- To upload a directory with its subdirectories, click the upload button at the top right and choose **Folder**. You can also drop files and directories on the window.
- To download a directory, you can use the folder explorer: click **Download** next to its name. You get one archive file.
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
4. Connect with the **Host** and **Port** shown there, or copy a command from **Connection Example**. An SFTP program also asks for a user name, which is `work`, and for your private key file.

If you closed the dialog, do not start another session. On the **Sessions** page, select **Upload Sessions**, click the session's name, and click **Run SFTP server** at the top right of the panel.

:::warning
Copy your files into `/home/work/<folder name>`. Files in any other place are lost when the session ends. Before you terminate it, check in the folder explorer that your files are there.
:::

These sessions are listed under **Upload Sessions** on the **Sessions** page. Their number is limited, and a session that transfers nothing for some time may be terminated automatically.

If **Run SFTP server** is disabled, point at it to see the reason. It needs:

- a resource group that you can see in the current project.
- permission for the current project to mount folders from the folder's storage host.
- a resource group for SFTP on that storage host, and an installed image for SFTP.

If something in this list is missing, select another project in the top bar or ask your administrator.

To connect to a session you already use for your work, see [SSH / SFTP connection](sftp_to_container.md#ssh-sftp-container).
