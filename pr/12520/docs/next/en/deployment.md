---
navTitle: Deployments
---

<a id="model-serving"></a>

# Deployments

A deployment runs your model as a service and gives it one address, the endpoint URL. Your apps send requests to that address, and it stays the same when copies of the model, called replicas, start or stop.

![](images/model-serving-diagram.webp)

There are three ways to deploy a model:

| When you | Do this |
|---|---|
| have the model in a storage folder | [Deploy from a model folder](#quick-deploy) |
| have no model yet | [Pick one in the Model Store](model_store.md#model-store) |
| want to choose the name, public access or every setting | [Create a deployment yourself](#create-deployment) |

The first two use a deployment preset, a set of values an administrator has prepared. For all three, your project needs a resource group that can run deployments.

<a id="quick-deploy"></a>

## Deploy from a model folder

The preset decides the runtime, the program that serves the model. For vLLM or SGLang, the folder needs only the files of the model. For the **Custom** runtime, it usually needs [configuration files](deployment_files.md#custom-runtime-config-files) too.

:::warning
If there is only one preset and your project has only one resource group, the deployment is created as soon as you click **Deploy as Service**. No dialog asks first, and you cannot change later whether the deployment is open to the public. If you do not know how many there are, or want to decide about public access yourself, [create the deployment](#create-deployment) on the **Deployments** page.
:::

1. On the **Data** page, find the folder that holds your model. To see only model folders, set the **Usage Mode** filter to **Models**.
2. Click **Deploy as Service** next to the folder's name. **Create New Deployment with Preset** opens.
3. Check **Preset** and **Resource Group**. Both are already filled in. You cannot change the resource group or public access later. To see whether the deployment will be public, [look at the preset](#using-a-preset-when-deploying-a-model).
4. Click **Deploy**. The page of the new deployment opens. The model answers requests once the banner **Deployment is ready** appears there. If it does not appear, see [If a deployment does not start](deployment_manage.md#deployment-does-not-start).

If the dialog says **No deployment presets available.**, [create the deployment](#create-deployment) yourself.

**Deploy as Service** is there only for folders whose usage mode is **Models**. If your model is in another folder, [create a folder](vfolder.md#create-storage-folder) with that usage mode and upload the files there. The button is disabled if your project has no resource group that can run deployments.

<a id="using-a-preset-when-deploying-a-model"></a>

### See what a preset sets

Click the ⓘ button next to **Preset**. **Deployment Preset Detail** lists the image, runtime, resources, number of replicas, public access and health check that the deployment will get.

If the preset does not say whether the deployment is open to the public, the deployment is private, and every request needs [an access token](deployment_access.md#generating-tokens). You cannot change this later. To choose it yourself, [create the deployment](#create-deployment) on the **Deployments** page.

<a id="create-deployment"></a>

## Create a deployment

A deployment has a name and an address. What it runs is in a revision: the model, the resources and the runtime, which is the program that serves the model, such as vLLM. Nothing runs until you add the first revision.

1. In the sidebar, click **Deployments**, then **Create Deployment**.
2. Fill in the dialog. **Deployment Name** is the only required field that starts empty.
3. Click **Create**. The page of the new deployment opens and asks for a first revision.
4. Click **Add Revision** and [add the revision](#add-revision). To do it later, click **Later**.

![](images/model_serving_create_modal.webp)

| Field | What to enter |
|---|---|
| **Deployment Name** | A name of up to 91 characters. A name that is already in use is accepted too, so choose one that no other deployment has. It is also used in the endpoint URL. |
| **Resource Group** | Where the deployment runs. You cannot change it later, not even with a new revision. |
| **Desired Replicas** | How many copies of the model run. At least 1. |
| **Tags** | Optional words to describe the deployment. Press `Enter` or type a comma or a space after each one. |
| **Open to Public** | On: anyone who can reach the address can use it. Off: every request needs [an access token](deployment_access.md#generating-tokens). You cannot change it later. |

If **Create Deployment** is disabled, your project has no resource group that can run deployments. Groups that only serve SFTP do not count. Ask your administrator to [assign one](admin_resources.md#manage-resource-group).

<a id="add-revision"></a>

## Add a revision

1. On the **Deployments** page, click the name of the deployment, then click **Add Revision**.
2. In the title of the dialog, choose **Preset Mode** or **Advanced Mode**.
3. Fill in the form.
   - In **Preset Mode**, choose where the model comes from in **Model Source**, then the folder or a model card from the Model Store, then a **Preset**.
   - In **Advanced Mode**, set everything yourself. [Revision settings](deployment_settings.md#add-revision-field-reference) explains the fields.
4. Decide whether to keep **Apply immediately after adding** on. If it is on, the new revision replaces the current one. If you turn it off, the revision is only saved, and you can [apply it later](deployment_manage.md#revisions-tab). Leave it on for the first revision, because a deployment does not run until a revision is applied.
5. Click **Add Revision**. The details of the new revision open. The model answers requests once the banner **Deployment is ready** appears on the deployment's page. If it does not appear, see [If a deployment does not start](deployment_manage.md#deployment-does-not-start).

![=800px](images/model_serving_add_revision_modal.webp)

To start from the revision that is running now, click **Load current revision** at the top of the form. The form is filled in and changes to **Advanced Mode**.

<a id="preset-mode"></a>

### Presets you can choose

For a model folder, the list has every preset. For a model card, it has only those that fit the card. A preset may ask for more than your resource group has, so check it with the ⓘ button first.

If there is no preset at all, click **Switch to Advanced Mode** in the message.

<a id="advanced-mode"></a>

### Adjust a preset's values

Choose a preset in **Preset Mode**, then switch to **Advanced Mode**. The form takes over the preset's image, runtime, resources and environment variables, and you can change them. The preset itself does not change.

The start command, the health check, the runtime parameters and the pre-start actions of the preset are not taken over. If you leave them empty, the values of the [configuration files](deployment_files.md#custom-runtime-config-files) or the runtime's own defaults are used. To run the model exactly as the preset does, enter them yourself. The health check is shown by the ⓘ button, which is only in **Preset Mode**, so note it before you switch. For the others, ask the administrator who made the preset.

The model of a model card is usually not in the **Model Folder** list, which has only your own folders and those of the project. In that case, go back to **Preset Mode** and choose another preset, or ask your administrator for a preset with the values you need.

When you switch back to **Preset Mode**, your changes are lost.

<a id="deployments-page"></a>

## Find your deployments

The **Deployments** page lists your own deployments in the current project. To edit or delete one, use the buttons next to its name.

![](images/serving_list_page.webp)

| Tab | Shows |
|---|---|
| **Serving** | Deployments with **Desired Replicas** of 1 or more. Their replicas may still be starting, or may have failed. |
| **Paused** | Deployments with **Desired Replicas** of 0. They answer no requests. The **Lifecycle** column says whether you or an auto-scaling rule set it to 0. |
| **Terminated** | Deployments that were deleted and have stopped. |

To check on a deployment, change it or delete it, see [Manage a deployment](deployment_manage.md#deployment-detail-page). To use the model from an app, see [Call a deployment](deployment_access.md#accessing-your-deployment).
