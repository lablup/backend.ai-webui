---
navTitle: Environments
---

# Environments

On this page you decide which images people can start sessions from, which registries those images come from, and which resource presets the session launcher offers.

Only superadmins can open it: in the admin console, **Operations** > **Environments**. Changes apply to new sessions. Running sessions keep what they started with.

<a id="make-registry-images-available"></a>

## Make the images of a registry available

1. On the **Registries** tab, click **Add Registry**.
2. Fill in the [registry settings](#registry-settings). In **Allowed Projects**, choose the projects that can use the images. While it is empty, no project can use the new registry.
3. Click **Add**.
4. Turn on the **Enabled** switch of the registry. The switch counts for your current domain only.
5. Click **Rescan Images** next to the registry name. Backend.AI reads the list of images from the registry.

The images are now on the **Images** tab. The session launcher offers only images that an agent has already downloaded, so [install the ones people need](#install-images). To offer every image instead, turn on **Show non-installed images** in the [system settings](admin_system_settings.md#system-settings).

If you need only a few images of a large registry, [import only those](#import-images) instead of rescanning.

<a id="manage-images"></a>

## Find an image

The **Images** tab lists the images of your current domain, newest first. To see what one project can use, choose it in **Project**.

![](images/image_list_page.webp)

The **Status** column shows these marks:

- **installed**: at least one agent has already downloaded the image.
- **installing**: an installation that you started here is running.
- **Private**: the image cannot be selected in the session launcher, even when it is installed. A label inside the image decides this.

The list leaves out deleted images. To see them, add a filter on **Image Status**. To show more columns, such as **Type**, **Aliases** or **Supported Accelerators**, click **Table Setting**.

<a id="install-images"></a>

## Install images

Installing downloads an image to one agent, and the session launcher then offers the image. For each image, the installation runs a short session of your own. Other agents download the image when a session first needs it there, and that session starts slowly.

1. On the **Images** tab, select the images.
2. Click **Install Image**.
3. In **Install Session Project**, choose the project the session runs in. It must be one that can use the image's registry. Only your own projects are listed, so if the list is empty, first add yourself to a [project](admin_projects.md#manage-projects).
4. In **Target Resource Group**, choose the resource group whose agent downloads the images.
5. Click **Install**.

![=520px](images/image_install_modal.webp)

An image that any agent already has is skipped, even if no agent of the chosen resource group has it.

<a id="import-images"></a>

## Import only the images you need

1. On the **Images** tab, click **Import Image**.
2. In **Image references**, enter one image per line, with the registry host and the tag. For example: `nvcr.io/nvidia/pytorch:26.09-py3`. The address of a container page in the NVIDIA NGC catalog works too, but you may have to add the tag.
3. Choose the **Architecture**.
4. Check the list under **Images to import**. If a registry is missing or turned off, use **Add Registry** or **Enable Registry** in that line.
5. Click **Import Image**. This only adds the images to the list. To let people select them, [install them](#install-images).

![=720px](images/import_image_modal.webp)

If some images fail, correct the cause and click **Retry Failed**.

To read the details of one listed image again, click **Rescan** in its row.

<a id="change-image-minimum-resources"></a>

## Change the minimum resources of an image

A session that asks for less than the minimum of its image is refused. The minimum comes with the image and was tested with it, so change it only for a clear reason.

1. On the **Images** tab, click **Edit Minimum Image Resource Limit** in the row of the image.
2. Enter the new values. CPU must be at least 1 and memory at least 1 GiB.
3. Click **Save**.

![=640px](images/update_image_resource_setting.webp)

<a id="change-image-apps"></a>

## Add an app to an image

The apps of an image are the buttons people see when they open an app in a session.

1. On the **Images** tab, click **Manage Apps** in the row of the image.
2. Click **Add app**.
3. Enter the **App Name**.
4. Enter the **Protocol**: `http` for a web app, `tcp` for another app, or `preopen` for an app that the image starts by itself. An app with `pty` is ignored.
5. Enter the **Port** that the app listens on in the container.
6. Click **OK**.

![=800px](images/manage_app_dialog.webp)

Each app needs a port of its own, from 1025 to 65534. The ports 2000 to 2003, 2200 and 7681 are reserved.

<a id="manage-docker-registry"></a>

## Manage registries

The **Registries** tab lists the container registries. `cr.backend.ai` is there from the start.

![](images/image_registries_page.webp)

- To change a registry, click **Edit** next to its name. The name itself cannot be changed.
- When new images have been pushed to the registry, click **Rescan Images**.
- To hide the images of a registry from your current domain, turn off **Enabled**.
- To remove a registry, click **Delete** and type the registry name. A registry cannot be deleted while Backend.AI still has images from it, deleted ones included. Turn off **Enabled** instead.
- On a site without internet access, `cr.backend.ai` cannot be reached. If you do not use its images, delete it or turn it off. If its images were loaded onto the agents beforehand, keep it on, or nobody can select them.

<a id="registry-settings"></a>

### Registry settings

![=520px](images/container_registry_editor_modal.webp)

| Setting | What to enter |
|---|---|
| **Registry Name** | Up to 50 characters. It must match the first part of the image names in the registry, for example `nvcr.io` for `nvcr.io/nvidia/pytorch`. It cannot be changed later. |
| **Registry URL** | The address, with `http://` or `https://`. |
| **Username**, **Password** | Only if the registry asks for them. A password needs a username. To replace the password of an existing registry, select **Change Password** first. |
| **Registry Type** | `docker`, `harbor`, `harbor2`, `github`, `gitlab`, `ecr` or `ecr-public`. Use `harbor2` for Harbor 2 or later, and `docker` for a registry that has no type of its own here. |
| **Project Name** | The project or namespace in the registry. Required. For several projects, add the registry once for each. |
| **SSL Verification** | Whether Backend.AI checks the certificate of the registry. Keep it on. Turn it off only for a registry with a self-signed certificate on a network you trust, because the connection can then be intercepted. |
| **Allowed Projects** | The projects whose members can choose the images. Registries that came with the installation, such as `cr.backend.ai`, are open to every project, whatever you choose here. Only active projects of your current domain are listed. A project must also be on this list before the registry can store the images that its members commit. |
| **Extra Information** | More settings as JSON. GitLab needs them: see [Connect a GitLab registry](#gitlab-container-registry-configuration). |

<a id="gitlab-container-registry-configuration"></a>

### Connect a GitLab registry

GitLab has one address for its registry and another for its API. Give both:

| | GitLab.com | Your own GitLab |
|---|---|---|
| **Registry URL** | `https://registry.gitlab.com` | The registry address, for example `https://registry.example.com` |
| **Extra Information** | `{"api_endpoint": "https://gitlab.com"}` | The GitLab address, for example `{"api_endpoint": "https://gitlab.example.com"}` |

In **Project Name**, enter the full path, for example `namespace/project-name`. As the password, use an access token with the scopes `read_registry` and `read_api`. Without `read_api`, rescanning fails.

<a id="manage-resource-preset"></a>

## Manage resource presets

A resource preset is a ready-made amount of CPU, memory and accelerators that people choose in the session launcher.

A preset that needs more than the person can use now is listed but cannot be selected, and the launcher says why. A preset of another resource group is not listed at all.

<a id="create-a-resource-preset"></a>

### Create a preset

1. On the **Resource Presets** tab, click **Create Preset**.
2. Enter a **Preset Name** with letters, digits, `.`, `_` and `-`. It cannot be changed later.
3. To offer the preset in one resource group only, choose it in **Resource Group**. Leave it empty to offer the preset everywhere.
4. Enter the resources. CPU and memory are required.
5. Enter **Shared Memory** if the preset needs it. The memory must be at least the minimum of the image plus the shared memory, or sessions with this preset are refused.
6. Click **Create**.

![=520px](images/create_resource_preset_dialog.webp)

Two presets of the same resource group cannot have the same name, and neither can two presets that are offered everywhere.

To change a preset, click **Edit** next to its name.

<a id="delete-a-resource-preset"></a>

### Delete a preset

:::danger
A deleted preset cannot be restored. Sessions that were started with it are not affected.
:::

1. Click **Delete** next to the preset name.
2. Type the preset name.
3. Click **Delete**.
