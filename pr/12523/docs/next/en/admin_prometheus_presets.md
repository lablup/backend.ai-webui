---
navTitle: Prometheus Preset
---

<a id="prometheus-query-presets"></a>

# Prometheus query presets

Backend.AI lets administrators define reusable **Prometheus query presets** that auto-scaling rules and other monitoring features can reference by name. A preset bundles a metric name, a PromQL query template, an optional time window, and optional filter / group labels so operators do not have to retype the same query for every rule. The **GPU Utilization by Node** card on the [Dashboard](admin_menu.md#admin-dashboard) also charts its data from such a preset.

The presets are managed from the **Prometheus Preset** tab on the Admin Deployments page (`/admin/deployments?tab=prometheus-preset`).

:::note[Superadmin only: live preview in the Auto Scaling Rule editor]
When a superadmin opens the Auto Scaling Rule editor for a deployment, sets **Metric Source** to `Prometheus`, and selects a preset, a live **Current value** preview appears below the preset selector showing the latest metric value from Prometheus. This preview is only visible to superadmin accounts.
:::

![](images/admin_prometheus_preset_list.webp)

<a id="prometheus-preset-list-and-filter"></a>

## List & filter

The preset table lists all Prometheus query presets across the cluster. The main columns are:

- **Name**: A unique, human-readable identifier for the preset. The cell also exposes inline **Edit** and **Delete** actions.
- **Metric Name**: The metric this preset reports (used as the display label by consumers such as auto-scaling rules).
- **Query Template**: The PromQL expression that will be executed. The cell is **copyable** — hover over the value and click the copy icon to copy the full template to the clipboard. This is useful when you want to paste the template into a Prometheus UI to verify the result.
- **Time Window**: The default look-back window (for example, `5m`) used when the query references a range vector.
- **Category Name**: The optional category the preset belongs to.
- **Filter Labels** / **Group Labels**: The optional labels that consumers can apply on top of the preset.

Other columns, such as **ID**, **Description**, and **Created At**, are hidden by default. Turn them on in the column settings.

You can search and narrow the list with the property filter above the table, and click any column header to change the sort order. The **Category** property can be selected from the categories defined on this cluster instead of typing a category ID.

<a id="prometheus-preset-column-settings"></a>

## Column settings persistence

The table includes a column-settings control that lets you hide columns you do not need and reorder the visible columns. Your choices are **persisted across sessions** per browser, so the table opens with your preferred layout the next time you visit the tab. Resetting the column settings restores the default Backend.AI layout.

<a id="prometheus-preset-create"></a>

## Create a preset

Click **Create Preset** above the table to open the **Create Preset** modal.

![=520px](images/admin_prometheus_preset_create_modal.webp)

The modal contains the following fields:

- **Name**: The preset's unique name. Must be unique across all Prometheus query presets.
- **Description**: A free-form description shown alongside the preset in selectors.
- **Category**: An optional category for grouping related presets. This is a dropdown listing the categories defined on the server, not a free-text field; leave it empty for **No category**. While the category list is still loading, the field shows a loading indicator and the rest of the form stays usable.
- **Metric Name**: The metric label that consumers (for example, auto-scaling rules) will display.
- **Query Template**: The PromQL expression to execute. As you type, a **live preview** area below the field shows what value the template returns against your Prometheus instance, so you can verify the template works before saving. The preview is debounced and updates automatically as you edit.
- **Time Window**: The default range-vector window, for example `5m`. Leave empty if the query does not use a range vector.
- **Filter Labels**: Optional list of label selectors that consumers can apply on top of the preset.
- **Group Labels**: Optional list of labels to group the query result by.

Click **Create** to save the preset. On success, the preset appears in the list and a confirmation toast is shown.

:::note
The dialog starts from a clean slate every time you open it. Values you typed in a previous session —
or the values of a preset you were editing a moment ago — never carry over into the next **Create Preset**
or **Edit Preset** dialog.
:::

<a id="prometheus-preset-edit"></a>

## Edit a preset

Click the **Edit** action in the **Name** cell of a preset row to open the **Edit Preset** modal. The modal is pre-populated with the preset's current values and exposes the same fields as the Create dialog, including the live preview area for the Query Template.

![=520px](images/admin_prometheus_preset_edit_modal.webp)

Click **Save** to apply your changes. Consumers of the preset (for example, auto-scaling rules referencing it) automatically pick up the new query template the next time they evaluate the metric.

<a id="prometheus-preset-delete"></a>

## Delete a preset

Click the **Delete** action in the **Name** cell of a preset row to open the deletion confirmation modal.

:::danger
Deleting a Prometheus query preset is **permanent and cannot be undone**. Auto-scaling rules and other features that reference the deleted preset will lose their query template and may stop functioning until they are reconfigured to point at a different preset.
:::

Because deletion is irreversible, the dialog requires you to **type the preset's name** into the confirmation input before the **Delete** button becomes enabled. Type the exact preset name shown in the dialog title and click **Delete** to confirm.
