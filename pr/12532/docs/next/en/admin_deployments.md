---
navTitle: Deployments
---

<a id="admin-deployments-page"></a>
<a id="admin-serving-page"></a>

# Deployments

Superadmins find, edit, and delete the deployments of every project here. A deployment offers a model through an API. In the admin console, open **Deployments**.

On the other tabs of this page, you prepare what users deploy with:

| Tab | Use it to |
|---|---|
| **Model Store Management** | [Publish models](admin_model_store.md#admin-model-store-management) in the Model Store |
| **Prometheus Preset** | [Define metrics](admin_prometheus_presets.md#prometheus-query-presets) for auto-scaling rules |
| **Deployment Presets** | [Prepare settings](admin_deployment_presets.md#deployment-presets) with which users deploy a model |
| **Runtime Parameters** | [Define the parameters](admin_runtime_parameters.md#runtime-variant-presets) of each runtime, the program that serves a model, such as vLLM |

<a id="find-a-deployment"></a>

## Find a deployment

1. Open the **Deployments** tab. It shows the deployments in **Serving**.
2. If the deployment is missing, switch to **Paused** or **Terminated**. A deployment is paused when its number of replicas is set to 0. Deleted deployments are in **Terminated**.
3. Use the filter, for example by name or endpoint URL, or click a label in the **Labels** column.

To see the resource group, the domain, or the project of each deployment, turn on these columns in the table settings.

<a id="admin-deployment-detail-page"></a>

## Check or change a deployment

- To see its replicas, revisions, and audit log, click its name. [Manage a deployment](deployment_manage.md#deployment-detail-page) explains the page.
- To see the settings it runs with, click the number in the **Revision** column.
- To change it, click **Edit Deployment** (pencil icon). You can change the name, **Desired Replicas**, and **Tags**. To change the image or the resources, [add a revision](deployment_manage.md#deployment-detail-page).

<a id="admin-delete-a-deployment"></a>

## Delete a deployment

:::danger
A deleted deployment cannot be restored, and its endpoint stops answering. The model folder and its files stay. Tell the owner first.
:::

1. Click **Delete Deployment** (trash icon) next to its name.
2. Type the name of the deployment and click **Delete**.
