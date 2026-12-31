---
navTitle: Environments
---

# Environments

<a id="manage-images"></a>

## Manage images

Admins can manage images, which are used in creating a compute session, in the
Images tab of the Environments page. In the tab, meta information of all images
currently in the Backend.AI server is displayed. You can check information such
as registry, architecture, namespace, image name, digest, and minimum
resources required for each image. For images downloaded to one or more agent
nodes, there will be an `installed` tag in the Status column. Private images
additionally show a `Private` tag in the Status column, and a private image
cannot be selected in the session launcher even when it is installed.

:::note
The feature to install images by selecting specific agents is currently
under development.
:::

![](../images/image_list_page.webp)


The image list displays additional columns for more detailed image information:

- **Architecture**: The CPU architecture of the image (e.g., x86_64, aarch64).
- **Namespace**: The namespace of the image within the registry.
- **Base Image Name**: The base name of the image, with alias tags for easier identification.
- **Version**: The version tag of the image.
- **Tags**: Detailed tags associated with the image, displayed as double tags with aliases.
- **Image Status**: The image's lifecycle status — `ALIVE`, `DELETED`, `PURGING`, or `PURGE_ERROR`.
- **Type**: The image's type — `COMPUTE`, `SERVICE`, or `SYSTEM`.
- **Local**: Whether the image comes from an agent's local Docker daemon instead of a registry.
- **Size**: The image size, shown in binary units.
- **Aliases**: The aliases registered for the image.
- **Supported Accelerators**: The accelerator types the image can run on.

You can select multiple uninstalled images and click the **Install Image** button to install them in
bulk. Installing an image enqueues a short-lived session that pulls the image, so the dialog asks
where that session runs:

- **Install Session Project**: The project the install session runs in. The session is created in this
  project as your own session, so only projects you belong to are listed.
- **Target Resource Group**: The resource group the image is pulled into. Only resource groups
  accessible from the selected project are listed.

Both fields are required, and the dialog's own button — which reads **Install** — stays disabled until
you have chosen a project and a resource group. Images in your selection that are already installed
are excluded from the request.

![=520px](../images/image_install_modal.webp)

Superadmins can register specific images without rescanning a whole registry. Click **Import Image**
to open the **Import Image from Registry** dialog, enter one full image reference per line — tag
included — under **Image references**, choose the **Architecture** to look up, review the
**Images to import** list, and click **Import Image**. An NVIDIA NGC catalog container URL can be
pasted in place of a reference.

![=720px](../images/import_image_modal.webp)

Superadmins can also refresh a single image's metadata from its registry with the **Rescan** action
in the image's row.

You can change the minimum resource requirements for each image by clicking the
**Edit** (pencil) action in the **Control** column, which opens the
**Edit Minimum Image Resource Limit** dialog. Each image has hardware and resource
requirements for minimal operation. (For example, for GPU-only images, there
must be a minimum allocated GPU.) The default value for the minimum resource
amount is provided as embedded in the image's metadata. If an attempt is made to
create a compute session with a resource that is less than the amount of
resources specified in each image, the request is automatically adjusted to the
minimum resource requirements for the image and then generated, not cancelled.

![=640px](../images/update_image_resource_setting.webp)

:::note
The minimum resource requirements included in the image metadata are values
that have been tested and determined, so unless you have a clear reason to
change the minimum resource amounts, it is recommended to keep the default values.
A changed limit applies to newly created sessions only.
:::

Additionally, you can add or modify the supported apps for each image by clicking the `Apps` icon located in the **Control** column.
Once you click the icon, the name of the app and its corresponding port number will be displayed accordingly.

![=800px](../images/manage_app_dialog.webp)

In this interface, you can add supported custom applications by clicking the **Add app** button. To delete an application, click the **Remove** button on the row.

:::note
App and port changes apply to newly created sessions only. Sessions that are already running are not affected.
:::

<a id="manage-docker-registry"></a>

## Manage docker registry

You can click on the Registries tab in Environments page to see the information
of the docker registry that are currently connected. `cr.backend.ai` is
registered by default, and it is a registry provided by Harbor.

:::note
In the offline environment, the default registry is not accessible, so
click the **Delete** (trash can) action in its **Registry Name** column and type the
confirmation text to delete it.
:::

Click the **Rescan Images** action in the **Registry Name** column to update image metadata for Backend.AI from
the connected registry. Image information which does not have labels for
Backend.AI among the images stored in the registry is not updated.

![](../images/image_registries_page.webp)

You can add your own private docker registry by clicking the **Add Registry**
button. The registry creation dialog contains the following fields:

- **Registry Name**: A unique name for the registry (up to 50 characters). Must match the prefix used in image names stored in the registry.
- **Registry URL**: The URL of the registry. A scheme such as `http://` or `https://` must be explicitly included.
- **Username**: Optional. Fill in if you have separate authentication settings in the registry.
- **Password**: Optional. When editing an existing registry, check the "Change Password" checkbox to modify it.
- **Registry Type**: Select the type of registry. Supported types include: `docker`, `harbor`, `harbor2`, `github`, `gitlab`, `ecr`, and `ecr-public`.
- **Project Name**: The project or namespace in the registry (required). Use the full path including namespace and project name for GitLab registries.
- **Extra Information**: A JSON string for additional configuration needed for each registry type.
- **SSL Verification**: Toggles whether Backend.AI verifies the registry's SSL certificate when connecting. **Enabled by default**, which is the recommended setting for any registry reachable over the public internet. Disable this only for a registry served with a self-signed certificate inside a trusted internal environment where you have already verified the network path; turning it off makes the connection vulnerable to man-in-the-middle attacks.
- **Allowed Projects**: Select the projects allowed to use the registry.

![=520px](../images/container_registry_editor_modal.webp)

### GitLab container registry configuration

When adding a GitLab container registry, you must specify the `api_endpoint`
in the Extra Information field. This is required because GitLab uses separate
endpoints for the container registry and the GitLab API.

For **GitLab.com (public instance)**:

- Registry URL: `https://registry.gitlab.com`
- Extra Information: `{"api_endpoint": "https://gitlab.com"}`

For **self-hosted (on-premise) GitLab**:

- Registry URL: Your GitLab registry URL (e.g., `https://registry.example.com`)
- Extra Information: `{"api_endpoint": "https://gitlab.example.com"}`

:::note
The `api_endpoint` should point to your GitLab instance URL, not the registry URL.
:::

Additional configuration notes:

- **Project path format**: When specifying the project, use the full path including
  namespace and project name (e.g., `namespace/project-name`). Both components
  are required for the registry to function correctly.

- **Access token permissions**: The access token used for the registry must have
  both `read_registry` and `read_api` scopes. The `read_api` scope is
  required for Backend.AI to query the GitLab API for image metadata during
  rescan operations.

You can also change the settings of an existing registry, except the
Registry Name, from the **Edit Registry** dialog.

After creating a registry and updating the image metadata, users still cannot
use the images immediately. You must enable the registry by toggling the
Enabled switch in the registry list to allow users to access images from
the registry.

<a id="manage-resource-preset"></a>

## Manage resource preset

The following predefined resource presets are displayed in the Resource
allocation panel when creating a compute session. Superadmin can manage these
resource presets.

![](../images/resource_presets_in_resource_monitor.webp)

Go to the Resource Presets tab on the Environments page. You can check the list
of currently defined resource presets.

![](../images/resource_preset_list.webp)

You can set resources such as CPU, RAM, fGPU, etc. to be provided by the
resource preset by clicking the **Edit** (pencil) action in the Name column.
The **Create Resource Preset** / **Edit Resource Preset** modal shows fields of the resources currently
available. Depending on your server's settings, certain resources may not be visible.
After setting the resources with the desired values, click **Save** and check if the corresponding preset is displayed
when creating a compute session. If available resources are less
than the amount of resources defined in the preset, the corresponding preset
would not be shown.

The resource preset dialog includes:

- **Preset Name**: A unique name for the preset (only alphanumeric characters, periods, hyphens, and underscores allowed).
- **Resource Group**: Associate the preset with a specific resource group. This field is optional — leave it empty (or clear it) to keep the preset global, so it applies regardless of the resource group.
- **Resource Preset**: Dynamic fields for each available resource type (CPU, Memory, GPU, etc.). Memory fields support dynamic unit input (`MiB`, `GiB`, `TiB`, `PiB`).
- **Shared Memory**: The amount of shared memory allocated for the preset. This value must be less than the **Memory** value.

![=520px](../images/modify_resource_preset_dialog.webp)

You can also create a resource preset by clicking the **Create Preset** button in the
right top of the Resource Presets tab. Resource preset names must still be
unique. If you enter a name that already exists, the server rejects the request
when you click **Create** and an error message is displayed.

![=520px](../images/create_resource_preset_dialog.webp)

To delete a resource preset, click the **Delete** (trash can) action in the Name column and type the
preset name to confirm.
