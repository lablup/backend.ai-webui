---
navTitle: Deployments of All Projects
---

# Model deployment

<a id="admin-deployments-page"></a>
<a id="admin-serving-page"></a>

## Admin deployments page

![](images/admin_serving_page.webp)

The Admin Deployments page has up to five tabs:

- **Deployments**: Displays the deployment list across all projects.
- **Model Store Management**: See the [Admin Model Store Management](admin_model_store.md#admin-model-store-management) section below.
- **Prometheus Preset**: Lets administrators manage reusable Prometheus query presets. See the [Prometheus Query Presets](admin_prometheus_presets.md#prometheus-query-presets) section below.
- **Deployment Presets**: Lets administrators manage reusable deployment presets that end users can apply when deploying a model. See the [Deployment Presets](admin_deployment_presets.md#deployment-presets) section below.
- **Runtime Parameters**: Lets administrators define the individual parameters that each runtime exposes to users when they add a deployment revision. See the [Manage runtime parameters](admin_runtime_parameters.md#runtime-variant-presets) section below.

The **Deployments** tab lists each deployment's **Endpoint URL** along with its owner and labels. To see which **Resource Group**, **Domain**, or **Project** a deployment belongs to, turn those columns on in the column settings.

Each deployment's key-value labels appear in the **Labels** column. Use the row's **Edit labels** action to change them.

:::note
Each individual admin deployment has its own address under the Admin Deployments page,
`/admin/deployments/<deployment id>`. When you open a deployment from the Admin Deployments page, the
URL changes to this path so that the deployment detail can be linked to or bookmarked directly.
:::

<a id="admin-deployment-detail-page"></a>

### Deployment detail page

When you open a deployment from the Admin Deployments page, the **Revisions** card on the Deployment Detail Page provides three tabs: **Current Revision**, **Revision History**, and **Audit Log**. These behave the same as on the user-facing Deployments page — for the full description of each tab, see the [Revisions Tab](deployment_manage.md#revisions-tab) section in the Model Deployment documentation.

- **Current Revision**: Shows the full configuration of the revision currently serving traffic. This includes a **Runtime Parameters** row that lists the runtime-variant parameter values configured for the revision (for `vLLM` and `SGLang` runtimes).
- **Revision History**: Lists every revision added to the deployment. Clicking a revision opens a detail view that shows the full configuration of that revision, including the **Runtime Parameters** row for `vLLM` and `SGLang` revisions.
- **Audit Log**: Shows a record of actions performed on the deployment.

The **Audit Log** tab tracks all action history for the deployment. Each entry includes:

- **Time**: The timestamp when the action was performed.
- **Action**: The name of the action that wrote the record.
- **Operation**: The type of action performed.
- **Result**: The outcome of the operation: **Success**, **Failed**, **Denied**, **Running**, or **Unknown**.
- **Description**: The error or denial details, shown only when the result is **Failed** or **Denied**; other rows show `-`.
- **Duration**: The time taken to complete the operation.
- **Triggered By**: The user who initiated the action.
- **Client IP**: The IP address the action was requested from, shown exactly as the server reports it. It may be partially masked by the administrator's client IP masking policy, or `-` when it was not recorded.

You can filter entries by **Result**, **Action**, **Operation**, **Triggered By**, and a **Time** date-range picker.
