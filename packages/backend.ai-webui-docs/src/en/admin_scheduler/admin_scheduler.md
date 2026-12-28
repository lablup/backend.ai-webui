---
navTitle: Scheduler
---

<a id="fair-share-scheduler"></a>

# Fair share scheduler

The Fair Share Scheduler page is available in the
**Admin Settings** menu. This feature allows superadmins to manage fair share scheduling weights
across a hierarchical structure of resource groups, domains, projects, and users.

Fair share scheduling allocates compute resources based on historical usage patterns,
ensuring that resources are distributed fairly among users. Users who have consumed fewer
resources in the past receive higher scheduling priority, while those who have used more
resources are given lower priority. Superadmins can fine-tune this behavior by adjusting
weights at each level of the hierarchy.

:::note
The Fair Share Scheduler is only available when a resource group's scheduler type is set
to `Fair Share`. To configure the scheduler type for a resource group, refer to the
[Manage resource group](#manage-resource-group) section.
:::

To access this feature, click the **Scheduler** menu item in the sidebar of the administration pages.
The page displays a Fair Share Setting tab with a 4-step drill-down interface.

![](../images/fair_share_resource_group_page.webp)

The page is organized into four hierarchical steps:

1. **Resource Group**: Configure core fair share parameters for each resource group
2. **Domain**: Set weights for domains within a resource group
3. **Project**: Set weights for projects within a domain
4. **User**: Set weights for individual users within a project

A step indicator bar at the top of the page shows your current position in the hierarchy.
Completed steps display the name of the selected item. You can click on any completed step
to navigate back to that level.

![](../images/fair_share_step_indicator.webp)

If the selected resource group does not have its scheduler type set to `Fair Share`, a
warning alert is displayed indicating that the Fair Share Scheduler is not enabled for that
resource group.

![](../images/fair_share_scheduler_warning.webp)

<a id="fair-share-resource-group-warnings"></a>

The page also warns when the entity you are looking at cannot actually use the resource group you drilled
into. Because the check is made against the domain or project you selected on the way down, the warning
follows your current position in the hierarchy instead of reflecting a stale selection:

- On the **Domain** step, a warning icon appears next to any domain for which the selected resource group
  is not allowed. Hovering the icon explains that the group may still be allowed in the domain's
  sub-projects.
- On the **Project** step, the same icon marks projects for which the selected resource group is not
  allowed.
- On the **User** step, a warning states that users under the selected project cannot use the selected
  resource group.

The matching alert is repeated inside the weight setting modal, so the mismatch is visible at the moment
you edit a weight rather than only in the table.

At each step, the following common features are available:

- **Filter**: A property filter above the table narrows the rows. The Resource Group step filters by
  **Name**, **Description**, **Active status**, and **Public Status**; the Domain and Project steps
  filter by **Name** and **Active status**; the User step filters by **Email**, **Name**, and **Active status**.
- **Pagination**: Navigate through results with configurable page size.

## Resource group

The Resource Group step displays a table of all resource groups with their fair share configuration.

![](../images/fair_share_resource_group_page.webp)

The table includes the following columns:

- **Name**: The resource group name. Click the name to drill into the domain-level settings for that resource group. The **Settings** (gear) action in this column opens the fair share settings of the resource group.
- **Allocation**: Resource usage showing used/capacity for each resource type allocated to the resource group (e.g., CPU, Memory, CUDA GPU).
- **Resource Weight**: Per-resource-type weights. Displays "default" if using the default weight.
- **Default Weight**: The fallback weight value for domains, projects, and users without a specified weight.
- **Decay Unit**: The period (in days) for aggregating usage.
- **Half Life**: The period (in days) over which the usage reflection rate decreases by half.
- **Lookback**: The range (in days) of usage history reflected in calculations.
- **Status**: Whether the resource group is **Active** or **Inactive**.
- **Created At**: The creation timestamp.

## Resource group fair share settings

Click the **Settings** (gear) action in the **Name** column of a resource group to open its
fair share settings modal.

![=520px](../images/fair_share_resource_group_setting_modal.webp)

:::warning
Changes are not immediately reflected in Fair Share calculations and may take
approximately 5 minutes due to the calculation cycle.
:::

The modal contains the following fields:

- **Resource Group**: Read-only field showing the resource group name.
- **Half Life**: The period over which the usage reflection rate decreases by half, specified in days (minimum 1). For example, if set to 7 days, usage from 7 days ago is calculated at 50%, and usage from 14 days ago at 25%. It is recommended to set this as a multiple of the decay unit.
- **Lookback**: The range of usage history reflected in Fair Share calculations, specified in days (minimum 1). Usage prior to this period is excluded from calculations. It is recommended to set this as a multiple of the half life.
- **Default Weight**: The default value applied to domains, projects, and users without a specified weight (minimum 0, step 0.1).
- **Resource Weights**: Per-resource-type weights (e.g., CPU, Memory, GPU), each with a minimum value of 0 and step 0.1. This section is only displayed if resource weights exist for the resource group.

## Domain

After selecting a resource group, the Domain step displays a table of domains with their
fair share weights and usage within that resource group.

![](../images/fair_share_domain_page.webp)

The table includes the following columns:

- **Name**: The domain name. Click the name to drill into project-level settings for that domain. The **Settings** (gear) action in this column opens the weight setting modal.
- **Weight**: The current weight value. Displays "default" if using the default weight.
- **Fair Share Factor**: The scheduling priority calculated by the scheduler. Higher values indicate higher priority.
- **Resource Allocation**: Average daily decayed resource usage per resource type (CPU, Memory, GPU / Day).
- **Status**: Whether the domain is **Active** or **Inactive**.
- **Modified At**: The last modification timestamp.
- **Created At**: The creation timestamp.

You can select multiple rows using the checkboxes on the left side of the table. When rows
are selected, two additional buttons appear:

- **Show Usage** (chart icon): Opens the Usage History modal for the selected items.
- **Bulk Edit** (pencil icon): Opens the weight setting modal to edit weights for all selected items at once.

<a id="fair-share-project"></a>

## Project

After selecting a domain, the Project step displays a table of projects with the same
column structure as the Domain step. Click a project name to drill into the User step.

![](../images/fair_share_project_page.webp)

The same bulk operations (Show Usage and Bulk Edit) are available when rows are selected.

<a id="fair-share-user"></a>

## User

After selecting a project, the User step displays a table of individual users with their
fair share weights and usage.

![](../images/fair_share_user_page.webp)

The table includes the following columns:

- **Email**: The user's email address. The **Settings** (gear) action in this column opens the weight setting modal.
- **Name**: The user's name.
- **Weight**: The current weight value. Displays "default" if using the default weight.
- **Fair Share Factor**: The scheduling priority calculated by the scheduler.
- **Resource Allocation**: Average daily decayed resource usage per resource type.
- **Modified At**: The last modification timestamp.
- **Created At**: The creation timestamp.

The same bulk operations (Show Usage and Bulk Edit) are available when rows are selected.

<a id="editing-fair-share-weights"></a>

## Editing fair share weights

To edit the fair share weight for a domain, project, or user, click the **Settings** (gear) action
in the first column (**Name**, or **Email** in the User step) of the desired row. This opens the weight setting modal.

![=520px](../images/fair_share_weight_setting_modal.webp)

:::warning
Changes are not immediately reflected in Fair Share calculations and may take
approximately 5 minutes due to the calculation cycle.
:::

In single-edit mode, the modal displays the entity name (read-only) and a weight input field.

- **Weight**: The multiplier that determines Fair Share scheduling priority. Higher weight results in higher priority. The default value is "1.0". A weight of "2.0" has twice the priority of "1.0". The minimum value is 0 with a step of 0.1.

To edit weights for multiple items at once, select the desired rows using the checkboxes in the
table, then click the Bulk Edit (pencil icon) button. In bulk-edit mode, the modal displays a
tag list of all selected entities and a single weight input that will be applied to all of them.

![=520px](../images/fair_share_weight_bulk_edit_modal.webp)

:::note
If the selected resource group does not have its scheduler type set to `Fair Share`,
a warning alert is displayed in the modal.
:::

## Viewing usage history

To view the usage history for domains, projects, or users, select the desired rows using
the checkboxes in the table, then click the Show Usage (chart icon) button. This opens
the Usage History modal.

![](../images/fair_share_usage_bucket_modal.webp)
<!-- TODO: Re-capture fair_share_usage_bucket_modal.webp once the usage graph actually renders in the modal (the 2026-09-28 capture showed no graph, so the previous screenshot is kept). -->

The modal displays the following:

- **Date range picker**: Select a date range for the usage history. Presets are available for Last 7 Days, Last 30 Days, and Last 90 Days.
- **Refresh button**: Manually refresh the usage data.
- **Context information**: Shows the resource group, domain, and project (depending on the current step).
- **Selected entities**: Displayed as tags showing the names of the selected items.
- **Usage chart**: A chart showing the average daily resource usage over the selected period.
