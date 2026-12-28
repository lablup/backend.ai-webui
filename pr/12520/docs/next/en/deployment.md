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

The first two use a deployment preset, a set of values an administrator has prepared. All three need a resource group that can run deployments in your project.

<a id="quick-deploy"></a>

## Deploy from a model folder

:::warning
If there is only one preset and your project has only one resource group, the deployment is created as soon as you click **Deploy as Service**. No dialog asks first.
:::

1. On the **Data** page, find the folder that holds your model. To see only model folders, set the **Usage Mode** filter to **Models**.
2. Click **Deploy as Service** next to the folder's name. **Create New Deployment with Preset** opens.
3. Check **Preset** and **Resource Group**. Both are already filled in.
4. Click **Deploy**. The page of the new deployment opens.

If the dialog says **No deployment presets available.**, [create the deployment](#create-deployment) yourself.

The button is there only for folders whose usage mode is **Models**. It is disabled if your project has no resource group that can run deployments.

<a id="using-a-preset-when-deploying-a-model"></a>

### See what a preset sets

Click the ⓘ button next to **Preset**. **Deployment Preset Detail** lists the image, runtime, resources, number of replicas, public access and health check that the deployment will get.

If the preset does not say whether the deployment is open to the public, the deployment is private. You cannot change this later. To choose it yourself, [create the deployment](#create-deployment) without this shortcut.

<a id="create-deployment"></a>

## Create a deployment

A deployment has two parts. The deployment itself has the name and the address. A revision says what runs: the model, the runtime and the resources. Nothing runs until you add the first revision.

1. In the sidebar, click **Deployments**, then **Create Deployment**.
2. Fill in the dialog. **Deployment Name** is the only required field that starts empty.
3. Click **Create**. The page of the new deployment opens and asks for a first revision.
4. Click **Add Revision** and [add the revision](#add-revision). To do it later, click **Later**.

![](images/model_serving_create_modal.webp)

| Field | What to enter |
|---|---|
| **Deployment Name** | A unique name of up to 91 characters. It is also used in the endpoint URL. |
| **Resource Group** | Where the deployment runs. You cannot change it later, not even with a new revision. |
| **Desired Replicas** | How many copies of the model run. At least 1. |
| **Tags** | Optional words to describe the deployment. Press `Enter` or type a comma or a space after each one. |
| **Open to Public** | On: anyone who can reach the address can use it. Off: every request needs [an access token](deployment_access.md#generating-tokens). You cannot change it later. |

If **Create Deployment** is disabled, your project has no resource group that can run deployments. Groups that only serve SFTP do not count. Ask your administrator to [assign one](admin_resources.md#manage-resource-group).

<a id="add-revision"></a>

## Add a revision

1. On the deployment's page, click **Add Revision**.
2. In the title of the dialog, choose **Preset Mode** or **Advanced Mode**.
3. Fill in the form.
   - In **Preset Mode**, choose where the model comes from in **Model Source**, then the folder or the model card, then a **Preset**.
   - In **Advanced Mode**, set everything yourself. [Revision settings](deployment_settings.md#add-revision-field-reference) explains the fields.
4. Decide whether to keep **Apply immediately after adding** on. If it is on, the new revision replaces the current one. If you turn it off, the revision is only saved, and you can [apply it later](deployment_manage.md#revisions-tab).
5. Click **Add Revision**. The details of the new revision open.

![=800px](images/model_serving_add_revision_modal.webp)

To start from the revision that is running now, click **Load current revision** at the top of the form. The form is filled in and changes to **Advanced Mode**.

<a id="preset-mode"></a>

### Presets you can choose

For a model folder, the list has every preset. For a model card, it has only those that fit the card. A preset may ask for more than your resource group has, so check it with the ⓘ button first.

If there is no preset at all, click **Switch to Advanced Mode** in the message.

<a id="advanced-mode"></a>

### Adjust a preset's values

Choose a preset in **Preset Mode**, then switch to **Advanced Mode**. The form takes over the preset's image, runtime, resources and environment variables, and you can change them. The preset itself does not change.

The start command, the health check, the runtime parameters and the pre-start actions of the preset are not taken over, so set them yourself. If you had chosen a model card, choose the model folder again. When you switch back to **Preset Mode**, your changes are lost.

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
