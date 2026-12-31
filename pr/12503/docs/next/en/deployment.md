---
navTitle: Deployments
---

<a id="model-serving"></a>

# Deployments

## Deployment overview

Backend.AI lets you deploy AI models as inference services through the **Deployments** feature. A deployment exposes a model behind a stable endpoint URL that end-user applications (mobile apps, web service backends, internal tools, and so on) can call to run inference.

![](images/model-serving-diagram.webp)

A deployment extends a regular compute session with automated maintenance, replica scaling, and a permanent endpoint address that does not change as replicas come and go. You only specify the scaling parameters you want; Backend.AI creates, monitors, and terminates the underlying inference sessions automatically so you do not have to manage them by hand.

## Deployments page

The Deployments page displays a list of all deployments in the current project. You can access it by clicking **Deployments** in the sidebar menu.

![](images/serving_list_page.webp)

Besides each deployment's lifecycle and replicas, the list shows its **Endpoint URL** and whether it is **Open to Public**, so you can copy a deployment's endpoint URL directly from the list.

At the top of the page, you can filter deployments by lifecycle stage:

- **Serving**: Shows deployments whose Desired Replicas is 1 or more. This is the default view.
- **Paused**: Shows deployments that are not terminated but have Desired Replicas at 0, so they serve no requests. The **Lifecycle** column shows whether you set Desired Replicas to 0 or an auto-scaling rule scaled the deployment down. They move back to **Serving** once Desired Replicas is 1 or more.
- **Terminated**: Shows deployments that have been terminated.

Click the `Create Deployment` button to open the **Create Deployment** modal.

:::note
If no resource group that can run deployments is assigned to the current project
(SFTP-only resource groups do not count), the `Create Deployment` button is
disabled. Hovering over it shows "Unavailable because no resource group is
assigned to this project." Ask your administrator to assign a resource group to
the project. Administrators can find how to do this in
[Manage resource group](admin_resources.md#manage-resource-group).
:::

<a id="create-deployment"></a>

## Creating a deployment

Creating a deployment is a two-step flow:

1. **Create the deployment** — a lightweight container that defines the deployment's identity (name, visibility, deployment metadata, and resource group).
2. **Add a revision** — a configuration snapshot that defines what actually runs (start command, environment variables, runtime variant, image, resources, model storage).

Each deployment can hold many revisions. Only one revision is *current* (serving traffic) at a time, and you can switch between revisions from the Revisions tab on the Deployment Detail Page.

### Create deployment modal

On the Deployments page, click the `Create Deployment` button to open the **Create Deployment** modal. The modal collects only deployment-level metadata; no revision is created at this point.

![](images/model_serving_create_modal.webp)

The modal contains the following fields:

- **Deployment Name**: A unique name used to identify the deployment across the dashboard, API, and the endpoint URL.
- **Resource Group**: The resource group where the deployment will run. If only one resource group is available to your project, the field is auto-selected and you can proceed without choosing one manually.
- **Desired Replicas**: The number of replicas you set for this deployment. Auto-scaling rules can change the running target without changing this value, and setting it to 0 pauses the deployment.
- **Tags**: Optional labels for organizing and filtering deployments. Press Enter or comma to add.
- **Open to Public**: When enabled, the endpoint is reachable without an access token. When disabled, every request must carry a token. See [Access Tokens](deployment_access.md#generating-tokens).

:::warning[The resource group and public access are fixed at creation]
From the moment the modal opens, a warning notice sits under the **Resource Group** field — *"The resource group selected at creation cannot be changed."* — and another under the **Open to Public** field — *"The public access setting selected at creation cannot be changed."*

The resource group belongs to the deployment rather than to a revision, so you cannot move a deployment to a different resource group later — not by editing the deployment and not by adding a new revision. **Open to Public** is fixed in the same way: in the **Edit Deployment** modal the checkbox is read-only and the same notice is shown under it. Pick both values before you create the deployment; if you need different ones, create a new deployment.
:::

Click `Create` to create the deployment. You are then taken to the Deployment Detail Page, which offers to add the first revision right away: click `Add Revision` to open the Add Revision modal, or `Later` to skip it for now. The **No Current Revision** warning is shown until you add the first revision.

To change deployment-level settings (name, desired replicas, or tags) after creation, click the **Edit** button on the **Basic Information** card, update the values in the **Edit Deployment** modal, and save your changes. The resource group and **Open to Public** setting cannot be changed here — both are fixed at creation, as described above.

<a id="add-revision"></a>

### Add revision

A revision captures every setting needed to run the inference server — image, start command, resources, model mounts, and environment variables. From the Deployment Detail Page, click `Add Revision` to open the modal.

![=800px](images/model_serving_add_revision_modal.webp)

Use the **Preset Mode** / **Advanced Mode** switcher in the modal title to select how to configure the revision.

When the deployment already has a current revision, a **Load current revision** banner appears above the form in both modes. Click **Load current revision** to pre-fill the form with the current revision's configuration as a starting point; the modal switches to Advanced Mode automatically if needed. The banner is not shown when the deployment has no current revision yet, and it disappears once you load the configuration.

#### Preset mode

Quickly add a revision using a pre-defined deployment preset.

- **Model Source**: Where this revision's model comes from — **Model Folder** or **Model Card**. The selector below changes to match your choice, and switching the source clears the model and preset selections you already made.
- **Model Folder** *(Model Folder source)*: The storage folder to mount on each replica.
- **Model Card** *(Model Card source)*: The model card to deploy. Its backing model folder is mounted on each replica, and only presets compatible with that card are offered. Click the ⓘ button next to the selector to open the **Model Card Detail** drawer for the selected card.
- **Preset**: A deployment preset compatible with the deployment's resource group. Click the ⓘ button next to the selector to view the preset details. With the **Model Card** source, the selector stays disabled with the hint *"Please select a model card first."* until you pick a card.

If the model card you selected has no model folder to mount, the revision is not created and an error message appears: *"The selected model source has no model folder to mount. Choose a different model card or model folder."* Pick a different model card, or switch the source back to **Model Folder**.

If no presets are available for the deployment's resource group, an informational message is shown. Switch to Advanced Mode to configure the revision manually.

#### Advanced mode

Configure every revision setting directly.

The form contains the following sections:

- **Model & Runtime**: Select the model folder, its mount destination, and the runtime variant. For `vLLM` / `SGLang` variants, a Runtime Parameters panel appears; for the `Custom` variant, a Service Configuration section appears. See the sections below for details on runtime-specific fields.
- **Health Check** and **Pre-Start Actions**: Configure health checking and the actions to run before the inference server starts. Both are available for every runtime variant.
- **Environments**: Choose the container image (Environment / Version) and add environment variables.
- **Cluster & Resources**: Allocate CPU, memory, and accelerator resources.
- **Advanced Settings** *(collapsible)*: Set the model definition file path and mount additional storage folders alongside the model folder.

At the bottom of the modal, check **Apply immediately after adding** to activate the new revision immediately upon creation. If unchecked, the revision is saved in an inactive state and you can apply it later from the Revisions tab.

<a id="quick-deploy"></a>

## Quick deployment

Preset-based quick deploy lets you create a deployment without a separate configuration file. You can start a quick deploy from two entry points:

- Browse a pre-configured model card in the [Model Store](model_store.md#model-store) and click the `Deploy` button to deploy it immediately using a preset.
- On the Data page, click a model folder's `Deploy as Service` button to open the **Create New Deployment with Preset** modal, then select a preset and resource group to deploy without any further configuration. To list only model folders, set the **Usage Mode** filter to **Models**. The button is disabled, with a tooltip that gives the reason, if the current project has no resource group that can run deployments (SFTP-only resource groups do not count).

For the full model deployment flow, see [Model Store](model_store.md#model-store).

<a id="using-a-preset-when-deploying-a-model"></a>

## Using a preset when deploying a model

End users apply a deployment preset through the **Create New Deployment with Preset** modal, which opens when you deploy a model from a storage folder on the Data page.

1. From the Data page, locate the model folder you want to deploy.
2. Click the **Deploy as Service** button on the folder row. The button appears only for folders whose usage mode is Model.
3. The **Create New Deployment with Preset** modal opens. Select the deployment preset to apply and the target resource group. If only one preset and one resource group are available, the model is deployed right away without this modal.
4. To inspect the preset's configuration before deploying, click the **ⓘ** (Info) button next to the preset selector to open the **Deployment Preset Detail** view.
5. Click **Deploy** to create the deployment using the selected preset's values.

![](images/vfolder_deploy_preset_detail.webp)

The **Deployment Preset Detail** view shows every field that the preset will apply when used — image, runtime, resources, cluster mode, replica count, visibility, and so on. It also includes a **Health Check** card:

- When health check is enabled in the preset: the card shows **Enabled** along with the configured Path, Interval, Max Retries, Max Wait Time, Status Code, and Startup Grace Period.
- When health check is disabled: the card shows **Disabled**.

For advanced configuration, go to the Deployments page and create a new deployment manually. The revision-add modal offers two modes: **Preset Mode** (applies the preset directly) and **Advanced Mode**, where the deployment launcher opens pre-filled with the preset's values so you can review and adjust them — image, runtime variant, resource slots, shared memory, resource options, cluster mode, cluster size, startup command, and environment variables — before confirming. The resource group, replica count, revision history limit, and **Open to Public** visibility belong to the deployment, not to a revision, so they are not in this modal. Editing a field in **Advanced Mode** does **not** modify the underlying preset; it only changes the values used for that one deployment.
