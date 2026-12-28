---
navTitle: Scheduler
---

<a id="fair-share-scheduler"></a>

# Scheduler

On this page you set how the fair share scheduler divides a resource group between domains, projects and users. Whoever used less recently starts sessions first. A higher weight raises the priority.

Only superadmins can open it: in the admin console, **Operations** > **Scheduler**. Changes can take about 5 minutes to show.

You can open and edit every resource group here, but the settings take effect only where **Scheduler** is set to `Fair Share`. You choose it in the [resource group settings](#scheduling-methods).

The page has four steps: **Resource Group**, **Domain**, **Project** and **User**. Click a name to go one step down. Click an earlier step at the top to go back.

<a id="how-priority-is-decided"></a>

## How the priority is decided

- The scheduler gives each user a **Fair Share Factor** from 0.0 to 1.0. The higher it is, the sooner the sessions of the user start.
- The factor falls as usage grows. Older usage counts less and less, and after a set time it no longer counts.
- A higher weight raises the priority. A weight of 2.0 counts twice as much as 1.0.
- Domains, projects and users each have a weight, and all three go into the factor of the user.
- Every resource group is calculated on its own. What somebody uses in one group does not change their priority in another.

<a id="set-up-a-resource-group"></a>

## Set up a resource group

1. In the **Resource Group** step, click **Settings** next to the resource group.
2. Set the values below.
3. Click **OK**.

![=520px](../images/fair_share_resource_group_setting_modal.webp)

| Setting | What it does |
|---|---|
| **Half Life** | The number of days after which usage counts half. With 7 days, usage from 7 days ago counts 50% and usage from 14 days ago 25%. At least 1. Use a multiple of the **Decay Unit**, the number of days whose usage is added up into one value. The list shows it, and you cannot change it here. |
| **Lookback** | The number of days of usage that count at all. Older usage is left out. At least 1. Use a multiple of the half life. |
| **Default Weight** | The weight of every domain, project and user without a weight of their own. 0 or more, in steps of 0.1. |
| **Resource Weight** | How much each type of resource counts, for example a GPU compared with a CPU core. 0 or more, in steps of 0.1. Shown only if the resource group has such weights. |

<a id="editing-fair-share-weights"></a>

## Set the weight of a domain, project or user

![](../images/fair_share_domain_page.webp)

1. Go to the step of the domain, project or user.
2. Click **Settings** next to the name. In the **User** step it is next to the email.
3. Enter the **Weight**, 0 or more in steps of 0.1. Leave it empty to use the **Default Weight** of the resource group.
4. Click **OK**.

To give several rows the same weight, select them and click **Bulk Edit**.

![=520px](../images/fair_share_weight_bulk_edit_modal.webp)

<a id="fair-share-resource-group-warnings"></a>

## Check the warnings

A weight has no effect when the resource group cannot be used. The page points this out, and the dialog for a single weight repeats it:

- **The Fair Share Scheduler is not enabled for the selected resource group**: the group uses another scheduler. Change it in the [resource group settings](#scheduling-methods).
- A warning icon next to the name in the **Domain** step: the domain cannot use the resource group. Its projects may still be allowed to.
- A warning icon next to the name in the **Project** step: the project cannot use the resource group.
- A message in the **User** step: users of the project cannot use the resource group.

<a id="fair-share-user"></a>

## Read the tables

The **Resource Group** step shows the settings above and **Allocation**, the resources in use and in total. The other steps show these columns:

| Column | Meaning |
|---|---|
| **Weight** | The weight in use. **default** means the **Default Weight** of the resource group. |
| **Fair Share Factor** | The calculated priority. Higher starts sooner. |
| **Resource Allocation** | Average use per day during the **Lookback** period. |

<a id="viewing-usage-history"></a>

## See the usage history

1. In the **Domain**, **Project** or **User** step, select one or more rows.
2. Click **Show Usage**. **Usage History** opens with a chart of the average daily usage.
3. Choose the period, for example **Last 30 Days**.

![](../images/fair_share_usage_bucket_modal.webp)
