---
navTitle: Prometheus Preset
---

<a id="prometheus-query-presets"></a>
<a id="prometheus-preset-list-and-filter"></a>
<a id="prometheus-preset-column-settings"></a>

# Prometheus presets

With a Prometheus preset, an [auto-scaling rule](deployment_manage.md#auto-scaling-rules) can use a metric from Prometheus without anyone writing the query again. Superadmins define the presets here. In the admin console, open **Deployments** and select the **Prometheus Preset** tab.

The **GPU Utilization by Node** card on the [admin dashboard](admin_menu.md#admin-dashboard) also reads its data from such a preset. If none fits, the card offers to create one.

![](images/admin_prometheus_preset_list.webp)

To try a query in Prometheus itself, copy it from the **Query Template** column.

<a id="prometheus-preset-create"></a>

## Create a preset

1. Click **Create Preset**.
2. Enter a **Name** that no other preset has.
3. Enter the **Metric Name**. Auto-scaling rules show the metric under this name.
4. Enter the **Query Template**, written in PromQL. A preview below the field shows the current result.
5. Fill in the other fields if you need them.
6. Click **Create**.

![=520px](images/admin_prometheus_preset_create_modal.webp)

| Field | What it does |
|---|---|
| **Description** | A note about the preset |
| **Category** | Groups presets. You can choose only from the categories your server has |
| **Time Window** | How far back the query looks, for example `5m`. Leave it empty if the query does not need a time range |
| **Filter Labels** | The labels by which the result can be filtered |
| **Group Labels** | The labels by which the result can be grouped |

When a superadmin selects the preset in an auto-scaling rule, **Current value** shows the latest value of the metric. Other users do not see it.

<a id="prometheus-preset-edit"></a>

## Edit a preset

1. Click the pencil icon next to the name of the preset.
2. Change the values and check the preview.
3. Click **Save**.

<a id="prometheus-preset-delete"></a>

## Delete a preset

:::danger
A deleted preset cannot be restored. Auto-scaling rules that use it may stop working, so select another preset in them first.
:::

1. Click the trash icon next to the name of the preset.
2. Type the name and click **Delete**.
