---
navTitle: Scheduler
---

<a id="fair-share-scheduler"></a>

# Scheduler

On this page you set how the fair share scheduler divides a resource group between domains, projects and users. Sessions of those who have used less lately start first: domains are compared first, then projects, then users.

Only superadmins can open it: in the admin console, **Operations** > **Scheduler**. Changes can take about 5 minutes to show.

You can open and edit every resource group here, but the settings take effect only where **Scheduler** is set to `Fair Share`. You choose it in the [resource group settings](admin_resources.md#scheduling-methods).

The page has four steps: **Resource Group**, **Domain**, **Project** and **User**. Click a name to go one step down. Click an earlier step at the top to go back.

<a id="how-priority-is-decided"></a>

## How the priority is decided

- Every domain, every project and every user in a project has a **Fair Share Factor** from 0.0 to 1.0. Higher starts sooner.
- The factor falls as usage grows. Older usage counts less and less, and after a set time it no longer counts.
- A higher weight raises the priority. With a weight of 2.0, usage counts half as much as with 1.0.
- Waiting sessions are ordered by the factor of the domain first. If it is equal, the factor of the project decides, and then that of the user. So a higher weight for a project helps all its users against other projects of the domain.
- A weight given to a user counts only in the project where you set it.
- Every resource group is calculated on its own. What somebody uses in one group does not change their priority in another.

<a id="set-up-a-resource-group"></a>

## Set up a resource group

1. In the **Resource Group** step, click **Settings** next to the resource group.
2. Set the values below.
3. Click **OK**.

![=520px](images/fair_share_resource_group_setting_modal.webp)

| Setting | What it does |
|---|---|
| **Half Life** | The number of days after which usage counts half. With 7 days, usage from 7 days ago counts 50% and usage from 14 days ago 25%. At least 1. Use a multiple of the **Decay Unit**, the number of days whose usage is added up into one value. The table of resource groups shows the **Decay Unit**, and you cannot change that unit in the WebUI. |
| **Lookback** | Usage older than this number of days is left out. At least 1. Use a multiple of the **Half Life**. |
| **Default Weight** | The weight of every domain, project and user without a weight of their own. Enter a value above 0, in steps of 0.1. |
| **Resource Weight** | How much each type of resource counts, for example a GPU compared with a CPU core. With a higher value, using that resource lowers the priority more. 0 or more, in steps of 0.1. Shown only if the resource group has resources. |

<a id="fair-share-project"></a>
<a id="editing-fair-share-weights"></a>

## Set the weight of a domain, project or user

![](images/fair_share_domain_page.webp)

The **Weight** field always shows the weight in use, even when that is the default. If you click **OK** without clearing it, the number is saved as a weight of its own. The row then no longer follows the **Default Weight**.

1. Go to the step of the domain, project or user.
2. Click **Settings** next to the name. In the **User** step it is next to the email.
3. Enter a **Weight** above 0, in steps of 0.1. To use the **Default Weight** of the resource group, clear the field.
4. Click **OK**.

To give several rows the same weight, select them and click **Bulk Edit**. To return them to the default, click **Clear** in the dialog and then **OK**. If you change nothing, click **Cancel**, because **OK** saves the weight in use for each row.

![=520px](images/fair_share_weight_bulk_edit_modal.webp)

<a id="fair-share-resource-group-warnings"></a>

## Check the warnings

A weight has no effect while the resource group uses another scheduler or cannot be used. The page shows a warning, and the dialog for a single weight repeats it:

- **The Fair Share Scheduler is not enabled for the selected resource group**: the group uses another scheduler. Change it in the [resource group settings](admin_resources.md#scheduling-methods). The **Resource Group** step does not show this message.
- A warning icon next to the name in the **Domain** step: the domain cannot use the resource group. If its projects are allowed to, you can leave it as it is.
- A warning icon next to the name in the **Project** step: the project cannot use the resource group. Add the group to **Allowed Resource Groups** of the [project](admin_projects.md#manage-projects). If only the dialog shows this message and there is no icon, the domain already allows the group and you need not change anything.
- A message in the **User** step: users of the project cannot use the resource group. The remedy is the same as for the project.

<a id="fair-share-user"></a>

## Read the tables

The **Resource Group** step shows the settings above and **Allocation**, the resources in use and in total. The other steps show these columns:

| Column | Meaning |
|---|---|
| **Weight** | The weight in use. **default** means the **Default Weight** of the resource group. |
| **Fair Share Factor** | The calculated priority of the domain, project or user in the row. Higher starts sooner. |
| **Resource Allocation** | Average usage per day during the **Lookback** period. Older usage counts less, as set in **Half Life**, so the value differs from the chart in **Usage History**. |

<a id="viewing-usage-history"></a>

## See the usage history

1. In the **Domain**, **Project** or **User** step, select one or more rows.
2. Click **Show Usage**. **Usage History** opens with a chart of the average daily usage in the last 7 days.
3. To see another period, choose it, for example **Last 30 Days**.

![](images/fair_share_usage_bucket_modal.webp)
