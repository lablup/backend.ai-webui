---
navTitle: Model Store
---

<a id="model-store"></a>

# Model Store

The Model Store lists models that your administrator has prepared. Open one to read about it, then deploy it to get a running service of your own.

![](images/model_store_page_v2.webp)

<a id="browsing-and-searching-models"></a>

## Find a model

1. In the sidebar, click **Model Store**.
2. Narrow the list with the filter bar, by **Model Name** or **Storage Host**. A model must match every condition you add. To leave out the models on one host, select **not equals**.
3. Click a card to read the details.

The newest models come first. To change the order, use the sort menu next to the filter bar.

A faded card has no deployment preset that fits the model. A preset is a set of deployment settings an administrator has prepared. You can read its details, but you cannot deploy it from here.

If the page says **Model Store project not found**, the Model Store is not set up on this server, or your account has no access to it. Ask your administrator.

<a id="model-card-details"></a>

## Read the model card

The card opens on the right with the description, the labels and the license. Before you deploy, look at two items:

- **Min Resource** is the least CPU, memory and GPU the model needs.
- **Model Folder** opens the folder with the files of the model.

If the model has a README, it is shown at the bottom.

![=800px](images/model_card_detail_drawer.webp)

<a id="deploy-from-model-store"></a>

## Deploy the model

:::warning
If only one preset fits the model and the project selected in the top bar has only one resource group, the deployment is created as soon as you click **Deploy**. No dialog asks first, and you cannot change later whether the deployment is open to the public. To decide that yourself, [create the deployment](deployment.md#create-deployment) on the **Deployments** page.
:::

1. In the model card, click **Deploy**. **Create New Deployment with Preset** opens.
2. Check **Preset** and **Resource Group**. Both are already filled in. You cannot change the resource group or public access later. To see whether the deployment will be public, click the ⓘ button next to **Preset**.
3. Click **Deploy**. The page of the new deployment opens.

![](images/model_card_deploy_modal.webp)

The model answers once the banner **Deployment is ready** appears on [the deployment's page](deployment_manage.md#deployment-detail-page). Then [call it from your app](deployment_access.md#accessing-your-deployment).

If the preset does not say whether the deployment is open to the public, the deployment is private, and [every request needs an access token](deployment_access.md#generating-tokens).

The deployment uses resources until you pause or delete it. If you do not need it, [delete it](deployment_manage.md#terminating-a-deployment).

<a id="cannot-deploy-from-model-store"></a>

## If you cannot deploy

- If the dialog says **No deployment presets available.**, no preset fits this model. Click the **Deployments page** link in the message and [create a deployment](deployment.md#create-deployment) there with your own settings. The model you chose here is not filled in for you. If its folder is not in the list when you add the revision, ask your administrator to prepare a preset for the model.
- If **Deploy** is disabled in the model card, the project selected in the top bar has no resource group that can run deployments. Groups that only serve SFTP do not count. Ask your administrator to assign one.
