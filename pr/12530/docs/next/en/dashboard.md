---
navTitle: Dashboard
---

<a id="dashboard"></a>
<a id="user-dashboard"></a>

# Dashboard

Start new work here, and see your sessions and the resources that are still free. Most cards show the project selected in the top bar. Project admins and superadmins have another dashboard in their own menus.

![](images/dashboard.webp)

<a id="dashboard-start-cards"></a>

## Cards that start something

| Card | What its button does |
|---|---|
| **Start Interactive Session** | Opens the [session launcher](sessions_all.md#create_session) for work you do yourself, for example in Jupyter Notebook. |
| **Start Batch Session** | Opens the launcher for a command that runs to its end without you. |
| **Start Session from Recent History** | Starts a session with the settings of an earlier one. You pick it from a list and arrive at the last step of the launcher. |
| **Create New Storage Folder** | [Creates a folder](vfolder.md#create-storage-folder) for files that must stay after a session ends. |
| **Start Deployment** | [Creates a deployment](deployment.md#create-deployment), so that other people and programs can use a model. It appears only if your server has model serving. |
| **Start From URL** | [Brings in a notebook, a repository or a model](start_from_url.md#start-from-url) from its address. |

<a id="dashboard-status-cards"></a>

## Cards that show something

For words such as agent, resource group and preset, see [Key concepts](overview.md#key-concepts).

| Card | What it shows |
|---|---|
| **My Sessions** | Your sessions in this project by status and by type. Click a number to list those sessions. |
| **My Recent Sessions** | Your newest sessions. |
| **My Total Resource Usage** | What all your sessions use, in every project and resource group, against your limit. If several limits apply, the strictest one counts. |
| **My Resources in Resource Group** | What you use and what is free for you in one resource group. |
| **Total Resources in Resource Group** | What everybody uses and what is free in one resource group. |
| **Resource Presets** | Whether each preset can start now. You add this card yourself. |
| **Agent Statistics** | The resources of all agents. |
| **Quota per storage volume** | How much you can still store on each volume, if the storage supports quotas. |
| **My Deployments** | Your deployments and the health of their replicas. |
| **Sessions Created** | How many sessions you created, over time. |
| **My Activity** | What you did, from the audit log. |

**Total Resources in Resource Group** and **Agent Statistics** may be missing, because your administrator can hide them.

To find out whether you can start a session now, add **Resource Presets**.

<a id="customizing-the-dashboard-layout"></a>

## Arrange the cards

- To move a card, drag its header.
- To resize a card, drag its bottom-right corner.
- To choose which cards you see, click **Edit**. A sidebar with all cards opens. Select a card there to add it, or clear it to take it off.

![](images/dashboard_edit_mode.webp)

The layout is saved to your account, so you see it in every browser. To go back to the original one, click **Reset layout** at the bottom of the sidebar. Your custom panels are kept. Cards that a new version of the WebUI brings appear by themselves.

<a id="card-settings"></a>

### Set what a card shows first

Some cards show one resource group or one time range. The selector on the card changes it only until you leave the page. To keep a choice, click **Edit**, open **Default card settings** of that card in the sidebar, and choose there.

<a id="automatic-refresh"></a>

### Refresh the cards

The cards refresh every minute. To change this, open the menu next to the refresh button and select **Off** or a time from 5 seconds to 10 minutes. To refresh at once, click the button.

<a id="custom-panels"></a>

## Add your own panel

A custom panel lists, counts or charts the items that match a condition you set, for example the sessions that failed.

1. Click **Edit**, then **Add** under **Custom panels** in the sidebar. **Add panel** opens.
2. In **Panel type**, select how the panel shows the items.
3. In **Data source**, select what it is about.
4. In **Title**, describe the condition you are going to set, because the panel does not show it. Without a title, the panel has the name of the data source.
5. In **Condition**, narrow down the items. For the sessions that failed, choose **Result** and `failure`. The preview below shows what matches. Click a column there to sort.
6. Click **Add**.

![](images/dashboard_panel_modal.webp)

To change or remove a panel later, click **Edit** or **Delete** next to it in the sidebar.

| Data source | What the panel can contain |
|---|---|
| **Sessions** | The sessions of the current project that you are allowed to see |
| **Deployments** | Your own deployments in the current project |
| **Data & Storage** | Folders, for superadmins only |
| **Audit Log** | Your own actions |

| Panel type | What it shows |
|---|---|
| **Table** | The matching items |
| **Count** | Their number |
| **Chart** | Their number per group (**Compare groups**) or over time (**Created over time**). To compare groups, select a property in **Group by**. **Show table** adds a list of the items under the chart. |
| **Grid** | For sessions only: up to 100 sessions, with their resources as cells colored by use |

**Grid** is offered only while **Session resource grid view** is on in the [experimental features](user_settings.md#experimental-features). If you turn it off, existing grids are shown as tables. A grid's display settings are chosen in the preview, not on the panel.

<a id="assistant-proposed-changes"></a>

## Let the assistant change the dashboard

If the **WebUI Assistant** [experimental feature](user_settings.md#experimental-features) is on, you can ask it in its chat to hide, move or add cards. The dashboard then shows the result as a preview and marks the changed cards. Click **Apply** to save it, or **Discard** to keep the dashboard as it was.
