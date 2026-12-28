---
navTitle: Model Store
---

<a id="model-store"></a>

# Model Store

The Model Store provides a card-based gallery of pre-configured models that you can browse, search, and deploy. You can access the Model Store from the sidebar menu.

![](../images/model_store_page_v2.webp)

## Browsing and searching models

The page uses a filter and sort layout at the top:

- **Property filter bar**: Add one or more conditions to narrow the card list. Two properties are available:
   * **Model Name**: Match model cards by name.
   * **Storage Host**: Match cards by the storage host that holds the model folder. Instead of typing a host name, pick one from the dropdown of storage hosts registered on the server; the value is committed as a filter condition as soon as you select it. Use the `equals` operator to keep only that host, or `not equals` to exclude it.
- **Sort**: Choose how results are ordered. The available options are `Name (A→Z)`, `Name (Z→A)`, `Oldest first`, and `Newest first`.
- **Refresh**: Click the refresh button to reload the card list.

   Because you pick the host from a list rather than typing it, a mistyped host name cannot silently produce an empty result set. Conditions stack with `AND`, so you can combine a name condition with a storage-host condition.

:::note
The model list is automatically scoped to the current domain's MODEL_STORE project. There is no separate domain filter — all cards visible on this page already belong to your domain.
:::

Each card displays the model brand icon, title (or name when no title is set), task tag, relative creation time, and the author with an icon. Cards that have **no compatible presets** for the current project are shown at 50% opacity. You can still open such a card to view its details, but you cannot deploy it from the Model Store: the **Create New Deployment with Preset** modal shows **No deployment presets available.** and its **Deploy** button is disabled.

If the `MODEL_STORE` project is not set up on the server, the page shows a *Model Store project not found* message with instructions to contact an administrator. If no model cards match your filters, the page displays *No models found*.

The list is paginated at the bottom. You can change the page size between `10`, `20`, and `50` entries.

## Model card details

Click a card to open the model card drawer on the right side of the page. The drawer shows the model title and description at the top, followed by the task, category, labels, and license tags, and then a details list with the following items:

- **Author**
- **Architecture**
- **Framework** (each framework is shown with an icon)
- **Version**
- **Created** and **Last Modified** timestamps
- **Model Folder**: A clickable link that opens the folder explorer for the model storage folder
- **Min Resource**: The minimum resource requirements (CPU, memory, GPU)

If the model card includes a README, it is rendered as a `README.md` card at the bottom of the drawer.

![=800px](../images/model_card_detail_drawer.webp)

<a id="deploy-from-model-store"></a>

## Deploying a model

Click the **Deploy** button in the drawer header to deploy the model as a service. The deploy flow behaves in one of two ways:

- **Auto-deploy**: If the model has exactly one available preset and the current project has exactly one accessible resource group, the deployment is created silently without showing a modal. You are then navigated to the Deployment Detail Page.
- **Create New Deployment with Preset modal**: Otherwise, a **Create New Deployment with Preset** modal opens with the following required fields:

   - **Preset**: A grouped dropdown of available deployment presets. When presets span multiple runtime variants, options are grouped by runtime variant name; otherwise the options are shown as a flat list.
   - **Resource Group**: The resource group where the service will run.

   Click the **Deploy** button in the modal to start the deployment. A success toast confirms that the model has been deployed, and you are navigated to the Deployment Detail Page.

![](../images/model_card_deploy_modal.webp)

:::note
If the selected model has no compatible presets for the current project, the modal shows
**No deployment presets available.** and its **Deploy** button is disabled. Follow the
**Deployments page** link in the message to create the deployment there instead.
:::

:::note
If no resource group that can run deployments is assigned to the current project
(SFTP-only resource groups do not count), the drawer's **Deploy** button is
disabled and shows "Unavailable because no resource group is assigned to this
project." when you hover over it. Ask your administrator to assign a resource
group to the project.
:::
