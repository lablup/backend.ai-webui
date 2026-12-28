---
navTitle: My Environments
---

<a id="my-environments"></a>

# My Environments

You can save a running session as an image, with every package you installed, and start new sessions from it. Your images are listed on the **My Environments** page. Other users cannot see them, but administrators can.

Saving a session is off by default. If **Request Container Commit** is missing from the session detail panel, ask your administrator to turn on **Enable container commit** in the [system settings](admin_system_settings.md#system-settings). They cannot save your session for you in the WebUI.

<a id="save-session-commit"></a>
<a id="convert-a-compute-session-to-a-new-private-docker-image"></a>

## Save a session as an image

:::warning
Files in `/home/work` and in mounted folders are not saved in the image. Move the files you want to keep from `/home/work` to a mounted folder. Install the packages you want to keep in the system folders, for example with `sudo pip install <package name>`. Packages you installed without `sudo` are in `/home/work/.local`: install them again.
:::

Your administrator decides whether you can use `sudo` in a session. If you cannot, keep Python packages in an [auto-mount folder](trouble_shooting.md#install_pip_pkg) instead. You then need no image.

1. [Start an interactive session](sessions_all.md#start-a-new-session) and install your packages in its [terminal](session_apps.md#use-web-terminal).
2. While the session is **RUNNING**, open its detail panel and click **Request Container Commit**.
3. In **Committed image name**, enter 4 to 32 characters: letters, digits, hyphens (`-`), underscores (`_`) or periods (`.`). If you already have an image with this name from the same environment, the new image replaces it.
4. Click **OK**.
5. Wait until the notification says **Commit session operation finished.** The image is then on the **My Environments** page.

![](images/push_session_to_customized_image.webp)

Until the image is finished, you may not be able to terminate the session. To stop saving, [force-terminate the session](session_page.md#delete_session). Its files outside a mounted folder are lost too.

The number of images you can have may be limited. If you reach the limit, [delete an image](#delete-customized-image) you no longer need.

<a id="utilizing-converted-images-of-ongoing-sessions"></a>

## Start a session from your image

[Start a new session](sessions_all.md#start-a-new-session) and select your image in **Environments / Version**. It is marked **Customized**, followed by the name you gave it.

![=674px](images/select_customized_image.webp)

<a id="copying-the-image-path"></a>

### Enter the image name yourself

If **Image Name (Manual)** is shown in the launcher, you can also enter the full name of the image:

1. On the **My Environments** page, click the copy icon in the **Full image path** column.
2. In the launcher, paste the name into **Image Name (Manual)**.

![=700px](images/copy_image_name_manual.webp)

<a id="delete-customized-image"></a>

## Delete an image

:::danger
A deleted image cannot be restored. You can no longer start sessions from it. Sessions already running from it go on.
:::

1. On the **My Environments** page, find the image by the name in the **Tags** column. The search field does not find this name; search for a part of the image path instead, such as `python`.
2. In the **Control** column, click the trash icon.
3. Type `Permanently Delete` and click **Delete**.
