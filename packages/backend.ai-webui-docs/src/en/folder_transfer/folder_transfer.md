---
navTitle: Transfer Files
---

# Transfer Files

## Using FileBrowser


Backend.AI supports [FileBrowser](https://filebrowser.org). FileBrowser is a program that helps you manage files on a remote server
through a web browser. This is especially useful when uploading a directory from
the user's local machine.

Currently, Backend.AI provides a FileBrowser as an application of a compute
session. Therefore, the following conditions are required to launch it.

- User can create at least one compute session.
- User can allocated at least 1 core of CPU and 512 MB of memory.
- Image that supports FileBrowser must be installed.
- The current project must have a resource group that sessions can use. Resource groups used only for SFTP do not count. Otherwise, the `Execute filebrowser` button in the folder explorer is disabled.

You can access FileBrowser in two ways.

- Execute FileBrowser from file explorer dialog of a storage folder.
- Launch a compute session directly from a FileBrowser image on Sessions page.

### Execute FileBrowser from folder explorer dialog

Go to the Data page and open the file explorer dialog of target
storage folder. Click the folder name to open the file explorer.

![](../images/click_folder_name.webp)

Click `Execute filebrowser` button in the upper-right corner of the explorer.

![](../images/folder_explorer.webp)

Backend.AI creates a dedicated compute session for the app and shows a
notification for it. When the session is ready, click the **Launch File browser**
button in the notification to open FileBrowser in a new window. The storage
folder you opened the explorer dialog from becomes the root directory. From the
FileBrowser window, you can freely upload, modify, and delete any directories
and files.

![](../images/filebrowser_with_new_window.webp)
<!-- TODO: Capture FileBrowser or SFTP screenshots on an operational server -->

The dedicated compute session is listed in the Sessions page. It is user's
responsibility to delete this compute session.

![](../images/filebrowser_in_session_page.webp)


:::note
If you accidentally close the FileBrowser window and want to reopen it, just
go to Sessions page and click the FileBrowser application button of the
FileBrowser compute session.

![=450px](../images/app_dialog_with_filebrowser.webp)
:::

### Create a compute session with FileBrowser image

You can directly create a compute session with FileBrowser supported images.
You need to mount at least one or more storage folders to access them. You can use
FileBrowser without a problem even if you do not mount any storage folder, but
every uploaded/updated files will be lost after the session is terminated.


:::note
The root directory of FileBrowser will be `/home/work`. Therefore, you
can access any mounted storage folders for the compute session.
:::

### Basic usage examples of FileBrowser

Here, we present some basic usage examples of FileBrowser in Backend.AI. Most
of the FileBrowser operations are intuitive, but if you need more detailed
guide, please refer to the
[FileBrowser documentation](https://filebrowser.org).

**Upload local directory using FileBrowser**

FileBrowser supports uploading one or more local directories while maintaining
the tree structure. Click the upload button in the upper right corner of the
window, and click Folder button. Then, local file explorer dialog will appear
and you can select any directory you want to upload.


:::note
If you try to upload a file to a read-only folder, FileBrowser will raise a
server error.
:::

![](../images/filebrowser_upload.webp)

Let's upload a directory with the following structure.

```shell
foo
+-- test
|   +-- test2.txt
+-- test.txt
```

After selecting `foo` directory, you can see the directory just uploaded
successfully.

![=796px](../images/filebrowser_upload_finished.webp)

You can also upload local files and directories by drag and drop.

**Move files or directories to another directory**

Moving files or directories in storage folder is also possible from FileBrowser.
You can move files or directories by following steps below.

1. Select directories or files from FileBrowser.

![=694px](../images/select_folders.webp)

2. Click the `arrow` button in the upper right corner of FileBrowser

![](../images/click_arrow_icon.webp)

3. Select the destination

![=266px](../images/select_the_destination.webp)

4. Click `Move` button

You will see that moving operation is successfully finished.

![=708px](../images/moving_operation_in_filebrowser_finished.webp)


:::note
FileBrowser is provided via application inside a compute session currently.
We are planning to update FileBrowser so that it can run independently
without creating a session.
:::

## Using SFTP server


Backend.AI supports SSH / SFTP file upload from both desktop app and
web-based WebUI. The SFTP server allows you to upload files quickly through reliable
data streams.


:::note
Depending on the system settings, running SFTP server from the file dialog may not
be allowed.

If the current project has no resource group visible to you, the `Run SFTP server` button is disabled. Resource groups used only for SFTP can be hidden from regular users, so the button may be disabled even when the project has one.
:::

### Execute SFTP server from folder explorer dialog in Data page

Go to the Data page and open the file explorer dialog of target storage folder.
Click the folder button or the folder name to open the file explorer.

Click `Run SFTP server` button in the upper-right corner of the explorer.

![](../images/folder_explorer.webp)

A new SFTP session is created automatically and a notification for it appears.
(This session will not affect resource occupancy.) Click the `Run SFTP server`
button in the notification to open the SSH / SFTP connection dialog.

![=800px](../images/SSH_SFTP_connection.webp)

For the connection, remember the host and port number, and use the private key of
the SSH keypair you registered in User Settings. Then, you can copy your
files to the session using the Connection Example code written in the dialog, or
referring to the following guide: [SFTP Connection Guide](#ssh-sftp-container).
To preserve the files, you need to transfer the files to the storage folder. Also,
the session will be terminated when there is no transfer for some time.


:::note
The connection uses the SSH public key registered in your user settings. Please
refer to [managing user's SSH keypair](#user-ssh-keypair-management).
:::
