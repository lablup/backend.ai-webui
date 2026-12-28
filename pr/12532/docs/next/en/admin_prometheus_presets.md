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

To try a query in Prometheus itself, copy it from the **Query Template** column and replace [placeholders](#prometheus-preset-create) such as `${{labels}}` with values.

<a id="prometheus-preset-create"></a>

## Create a preset

1. Click **Create Preset**.
2. Enter a **Name** that no other preset has. Auto-scaling rules show the preset under this name.
3. In **Metric Name**, enter the name of the Prometheus metric that the query uses.
4. Enter the **Query Template**, written in PromQL. A preview below the field shows the current result, without the **Time Window** and the labels you enter below. If it is empty or shows **Query execution failed**, enter `up` for a moment. If that shows a value, the connection works; then test your query with real values in place of the placeholders.
5. If an auto-scaling rule will use the preset and the metric has the label `deployment_id`, add that label to **Filter Labels** and use `${{labels}}` in the query. Without it, the rule also reads the values of other deployments. Fill in the other fields if you need them.
6. Click **Create**.

![=520px](images/admin_prometheus_preset_create_modal.webp)

The placeholders in a query template are replaced with values when the query runs. For example:

```text
sum by (${{group_by}}) (rate(http_requests_total{${{labels}}}[${{window}}]))
```

| Field | What it does |
|---|---|
| **Description** | A note about the preset |
| **Category** | Groups presets. You can choose only from the categories your server has |
| **Time Window** | How far back the query looks, for example `5m`. It replaces `${{window}}`. Leave it empty if the query does not have this placeholder |
| **Filter Labels** | The labels by which the result can be filtered. They replace `${{labels}}`. With `deployment_id`, an auto-scaling rule reads only the values of its own deployment |
| **Group Labels** | The labels by which the result can be grouped. They replace `${{group_by}}` |

When a superadmin selects the preset in an auto-scaling rule, **Current value** shows the latest value of the metric. Other users do not see it.

<a id="prometheus-preset-edit"></a>

## Edit a preset

1. Click the pencil icon next to the name of the preset.
2. Change the values and check the preview.
3. Click **Save**. Auto-scaling rules that use the preset follow the change at once.

<a id="prometheus-preset-delete"></a>

## Delete a preset

:::danger
A deleted preset cannot be restored. Auto-scaling rules that use it stop working, so select another preset in them first. There is no list of these rules, so ask the owners of the deployments. If the **GPU Utilization by Node** card uses the preset, the card becomes empty too.
:::

1. Click the trash icon next to the name of the preset.
2. Type the name and click **Delete**.
