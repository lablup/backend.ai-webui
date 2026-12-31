---
navTitle: Deployment Presets
---

<a id="deployment-presets"></a>
<a id="managing-deployment-presets"></a>

# Deployment presets

With a deployment preset, users deploy a model without filling in the settings themselves. Superadmins prepare the presets here. In the admin console, open **Deployments** and select the **Deployment Presets** tab.

A preset holds an image, a runtime, resources, and the other settings of a deployment. Users pick one when they [deploy a model folder](deployment.md#using-a-preset-when-deploying-a-model) or a model from the [Model Store](model_store.md#model-store).

![](images/admin_deployment_preset_list.webp)

If a deployment already works well, you can start from it: in its **Revision History**, open the more menu (`...`) of a revision and select **Create preset from this**.

<a id="preset-review-step"></a>
<a id="create-a-deployment-preset"></a>

## Create a deployment preset

1. Click **Create Preset**.
2. Fill in **Basic Info**, then click **Next**.
3. If the preset needs it, fill in **Model & Execution**. Click **Next**.
4. In **Review**, check the values. If a card is marked with an error, click **Edit** on it.
5. Click **Create**. Users can now choose the preset when they deploy a model.

![=800px](images/deployment_preset_create_modal.webp)

<a id="preset-basic-info"></a>

### Basic Info fields

| Field | What it does |
|---|---|
| **Name** | Required, without spaces. A name such as `vLLM-GPU-Large` helps users choose |
| **Description** | What the preset is meant for |
| **Runtime** | Required. The program that serves the model, such as vLLM or SGLang |
| **Runtime Parameters** | Values for the [parameters of the runtime](admin_runtime_parameters.md#runtime-variant-presets). Not shown for **Custom** |
| **Service Configuration** | [How the server is started](deployment_settings.md#service-configuration). Shown for **Custom** and other runtimes that read files from the model folder |
| **Enable Health Check**, **Pre-Start Actions** | The same as in the [revision settings](deployment_settings.md#health-check-and-pre-start-actions). The health check is off at first |
| **Image** | Required. The image the replicas run. It must contain the runtime you chose; no warning appears if it does not |
| **Resource Slots** | CPU and memory are required. Add accelerators with **Add Resource Slot** |
| **Resource Options** | Extra options as name and value, for example the name `shmem` with the value `8g` for shared memory |
| **Cluster Mode**, **Cluster Size** | Required. If you are not sure, choose **Single Node**. If you choose **Multi Node** and your cluster is not set up for it, deployments made with the preset fail to start |
| **Replica Count** | Required. The number of replicas of a new deployment |
| **Revision History Limit** | How many revisions a deployment keeps, the newest one included. When a revision is added, older ones over this number are deleted, except the running one |
| **Open to Public** | Whether the endpoint works without an access token |

<a id="preset-model-and-execution"></a>

### Model & Execution fields

| Field | What it does |
|---|---|
| **Startup Command** | Prepares the environment before the model server starts, for example with `pip install` for the packages you need. It runs in `/bin/bash`, so you can join commands, for example with `&&` |
| **Bootstrap Script** | A script that runs once in each replica, before the **Startup Command** |
| **Environment Variables** | Names and values for the replicas |
| **Model Definition** | When you turn it on, **Model Name** and **Model Path** are required. If the runtime reads `model-definition.yaml` from the model folder, the values in that file win. In **Metadata** you can describe the model |

The command that starts the model server itself does not belong in **Startup Command**. For **Custom**, enter it in **Service Configuration**. For vLLM and SGLang, the server already has the command, so you do not enter one.

<a id="edit-a-deployment-preset"></a>

## Edit a deployment preset

1. Click the pencil icon next to the name of the preset.
2. Change the values. The steps are the same as for a new preset.
3. In **Review**, click **Save**.

The changes apply to deployments that are created afterwards.

<a id="delete-a-deployment-preset"></a>

## Delete a deployment preset

:::danger
A deleted preset cannot be restored. Deployments that were made with it keep running.
:::

1. Click the trash icon next to the name of the preset.
2. Type the name and click **Delete**.
