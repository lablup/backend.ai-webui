---
navTitle: My Environments
---

<a id="my-environments"></a>

# My Environments

The My Environments page allows you to manage customized images created through
[session commits](#save-session-commit).

On the Images tab, you can view and manage images that were converted from
compute sessions. The table displays the following metadata for each image:

- **Full image path**: The complete image path, with a copy icon to quickly
  copy it to your clipboard
- **Control**: Contains the delete button for removing the image
- **Registry**: The container registry where the image is stored
- **Architecture**: The CPU architecture of the image
- **Namespace**: The namespace the image belongs to
- **Base Image Name**: The name of the base image
- **Version**: The version identifier of the image
- **Tags**: Labels associated with the image
- **Digest**: The unique content hash of the image

![](images/my_environments.webp)

## Searching and refreshing the image list

You can filter the image list by typing a keyword in the search bar at the top
of the table. The list updates in real time as you type, showing only the
images that match your search term.

To refresh the image list, click the reload button next to the search bar.

## Copying the image path

You can copy the full image path and use it to create a session with a manual
image name.

1. Click the copy icon next to the image name in the **Full image path** column
   to copy it to your clipboard
2. Navigate to the Sessions page and start creating a new session
3. Paste the copied image path into the manual image input field

![=700px](images/copy_image_name_manual.webp)

<a id="delete-customized-image"></a>

## Deleting a customized image

To delete an image:

1. Click the red trash icon in the **Control** column.
2. In the confirmation modal, type `Permanently Delete` in the input field and confirm the deletion.

:::warning
Deleting an image is irreversible. After deletion, you will not be able to
create a new session using that image.
:::

## Customizing table columns

If you want to hide or show certain columns, click the gear icon at the
bottom right of the table. A dialog appears where you can select which
columns to display.

![=420px](images/table_setting.webp)

<a id="save-session-commit"></a>

## Save session commit


Backend.AI supports the \"Convert Session to Image\" feature. Committing a `RUNNING` session will save the
current state of the session as a new image. Click the `Request Container Commit` button (the fourth icon) in the session detail panel
to open the **Commit Session** dialog displaying the session information. After entering the **Committed image name**, users can convert the session to
a new image. The image name must be 4 to 32 characters long and can only contain alphanumeric letters, hyphens (`-`),
underscores (`_`), or periods (`.`). Depending on the system configuration, this button may not be shown.

![](images/push_session_to_customized_image.webp)

After filling out the image name in the input field, click the `OK` button.
The customized image created in this way can be used in future session creations. However, directories
mounted to the container for image commits are considered external resources and are not included in
the final image. Remember that `/home/work` is a mount folder (scratch directory), so it is not included.


:::note
Currently, Backend.AI supports "Convert Session to Image" only when the session is in `INTERACTIVE` mode.
To prevent unexpected error, users may not be able to terminate the session during committing process.
To stop the ongoing process, check the session, and force-terminate it.
:::

:::note
The number of times to "Convert Session to Image" may be limited by the user resource policy. In this case,
[remove the existing customized image](#delete-customized-image) and try again. If this does not resolves
the problem, please contact the administrator.
:::

## Utilizing converted images of ongoing sessions

Converting an ongoing session into an image allows users to select this image from the environments in the session launcher
when creating a new session. This image is not exposed to other users and is useful for continuing to use the current session
state as is. The converted image is tagged with `Customized<session name>`.

![=674px](images/select_customized_image.webp)

To manually enter the environment name for future session creation, please click the copy icon.

![=512px](images/copy_customized_image.webp)

<a id="convert-a-compute-session-to-a-new-private-docker-image"></a>

## Convert a compute session to a new private Docker image

You can convert a running compute session (container) to a new Docker image
that you can use later to create a new compute session.

- First, prepare your compute session by installing the packages that you need
  and adjust the configurations as you like.

:::note
If you want to install OS packages, for example via `apt` command, it
usually requires the `sudo` privilege. Depending on the security policy
of the institute, you may not be allowed to use `sudo` inside a
container.

It is recommended to use a
[folder with auto-mount configured](mount_vfolder.md#using-automount-folder) to install
[Python packages via pip](trouble_shooting.md#install_pip_pkg). However, if you want to add
Python packages in a new image, you should install them with
`sudo pip install <package-name>` to save them not in your home but in
the system directory. The contents in your home directory, usually
`/home/work`, are not saved in converting a compute session to a new
Docker image.
:::
- When your compute session is prepared, commit it as described in
  [Save session commit](#save-session-commit). The new image is listed on the
  [My Environments](#my-environments) page.
- The commit action is shown only when an administrator has turned on
  **Enable container commit** in [System Settings](admin_system_settings.md#system-settings). If it is
  not shown, ask an administrator to convert the session and send you the full
  image name and tag.
- To create a compute session from the image, select it from the environments
  in the session launcher, or enter its name in the **Image Name (Manual)**
  field. This field is shown only when an administrator has turned on
  **Custom image** in System Settings. The image is private and is not revealed
  to other users.

  ![=700px](images/session-creation-by-specifying-image-name.webp)

- A new compute session will be created using the new Docker image.
