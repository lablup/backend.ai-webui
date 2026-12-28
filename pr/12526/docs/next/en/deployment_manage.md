---
navTitle: Manage a Deployment
---

<a id="deployment-detail-page"></a>

# Deployment detail page

Click on a deployment name in the Deployments list to view detailed information about the deployment.

## Deployment alerts

The Deployment Detail Page shows contextual alert banners at the top, reflecting the current state of the deployment:

- **Deployment is ready**: Shown when the deployment's status is **Ready**, it has a revision, and at least one replica is running. Includes a **Test in Chat** button as a shortcut to the LLM Chat Test interface so you can test the model without leaving the page.
- **Private deployment - use an access token to access the endpoint.**: Shown when **Open to Public** is disabled, the endpoint URL has been issued, and the deployment does not have an access token yet. Includes an **Add Access Token** button that opens the Create Access Token dialog directly from the banner. The banner disappears once you create the first token. See [Access Tokens](deployment_access.md#generating-tokens).
- **No revision is deployed - add a revision to activate this service.**: Shown when the deployment has no current revision. Click `Add Revision` to create the first revision and activate the service.
- **The desired replica count is 0, so the deployment is unavailable. Set it to 1 or more to start serving requests.**: Shown when **Desired Replicas** is 0. Click **Edit** on the **Basic Information** card and set **Desired Replicas** to 1 or more.
- **No replicas are available, so the deployment is unavailable. Check the revision settings and replica status.**: Shown when **Desired Replicas** is 1 or more but no replica is running. Check the current revision and the [Replicas](#replicas-tab-history) card.
- **This deployment belongs to a different project**: Shown when the deployment belongs to a different project than the currently selected one. The `Add Revision` button is disabled while this alert is shown. Click the **Switch to '{project name}'** button in the alert to switch to that project and manage the deployment.

## Basic information

The **Basic Information** card shows the deployment's metadata:

- **Lifecycle**: The deployment's status. Click the **Scheduling History** button next to it to view the deployment's scheduling events. See [Scheduling history](#scheduling-history).
- **Endpoint URL**: The URL for calling the deployment.
- **Visibility**: Shown as a Public / Private tag. **Public** means the endpoint is reachable without an access token; **Private** means callers must supply a valid access token.
- **Desired Replicas**: The number of replicas the deployment keeps running.
- **Tags**
- **Labels**: The key-value labels attached to the deployment. Click **Edit labels** in this row to change them.
- **Deployment ID**
- **Resource Group**: The resource group the deployment runs in. It is set once when the deployment is created and does not change per revision.
- **Project** and **Domain**

The model folder, resources, image, and environment variables of the running revision are shown in the [Current revision tab](#revisions-tab).

![](images/endpoint_detail_visibility.webp)

### More menu (edit and delete)

The **Basic Information** card's header exposes an **Edit** button alongside a **More** menu. The **Edit** button opens the **Edit Deployment** modal described in [Create deployment modal](deployment.md#create-deployment). The More menu contains **Delete Deployment**.

![=196px](images/endpoint_detail_more_menu.webp)

<a id="scheduling-history"></a>

### Scheduling history

Click the **Scheduling History** button next to the lifecycle status in the **Basic Information** card to open the **Deployment Scheduling History** modal. It lists the scheduling events recorded for this deployment, newest first, with a property filter bar (ID, Phase, Result, From Status, To Status, Error Code, Message, Created At, Updated At) and a refresh button.

![](images/deployment_scheduling_history.webp)

<a id="scheduling-history-substeps"></a>

An event that recorded sub-steps has an expand arrow on the left of its row. Click it to reveal a compact inline table of that phase's sub-steps, one row per step, with the following columns:

- **Step**: The name of the sub-step.
- **Result**: The outcome of the sub-step, shown as a color-coded marker.
- **Duration**: How long the sub-step took, for example `120 ms` or `1.35 s`.
- **Time**: When the sub-step started, to the millisecond.
- **Error Code**: The error code recorded for the sub-step, or `-` when there is none.
- **Message**: Detail or error text for the sub-step, collapsed to a single line.

The **Replica Scheduling History** modal, opened from the Replicas tab, uses the same table. See [Replicas](#replicas-tab-history).

<a id="revisions-tab"></a>

## Revisions tab

The **Revisions** card on the deployment detail page has three tabs: **Current Revision**, **Revision History**, and **Audit Log**. The `Add Revision` button at the top of the card is available from all tabs and opens the Add Revision modal (see [Add Revision](deployment.md#add-revision)).

### Current revision tab

The **Current Revision** tab shows the full configuration of the revision that is currently active and serving traffic.

![](images/current_revision_tab.webp)

The following fields are displayed:

- **Revision Number**: The auto-assigned sequential number of this revision (for example, *#3*).
- **Revision ID**: The UUID of this revision.
- **Created At**
- **Resource Allocation**: The resource allocation (CPU, memory, and accelerators) for each replica, together with the **Shared Memory (SHM)** size. Shared memory is the size of `/dev/shm` available to the inference server, which matters for multi-GPU and multi-process inference workloads.
- **Model Folder**: The model folder mounted into each replica, shown as a link, together with **Mount Destination For Model Folder**. When the revision mounts a subfolder, a `Subpath: <value>` line is shown as well.
- **Model Definition File Path**: Path to the model definition file within the model folder.
- **Additional Mounts**: Extra storage folders mounted into each replica.
- **Runtime**: The serving runtime (for example, `vLLM`, `SGLang`, or `Custom`).
- **Runtime Parameters**: Runtime-variant preset parameter values configured for this revision (for example, DType: float32, Quantization: awq). Shown only for `vLLM` or `SGLang` revisions that have preset parameter values configured. Shows a dash for the `Custom` runtime or revisions with no preset values.
- **Runtime Configuration**: Additional `vLLM` or `SGLang` settings, displayed as a JSON blob. Shown only when such configuration exists for the runtime.
- **Image**: The container image used to run the replica.
- **Cluster Mode**: The clustering layout of each replica's compute session (mode / size).
- **Environment Variables**: Key-value pairs injected into the container, shown one per line as `KEY=VALUE` with each value exactly as it was saved.

When the model definition file defines a model, the following fields are also shown:

- **Model Name**, **Model Path**, **Start Command**, **Port**, **Shell**, **Pre-Start Actions**, **Health Check URL**, **Startup Grace Period**, **Max Retries**, **Interval (s)**, **Max Wait Time (s)**, **Expected Status Code**

The health check fields are shown only for a revision that has a health check configured.

**Applying-in-progress state**

While a different revision is being applied, the **Current Revision** tab shows an alert: *"Applying revision N."* A **View Revision** button in the alert opens a detail drawer for the revision currently being applied. The tab refreshes automatically every 5 seconds until the apply completes.

**Empty state**

If no revision has been deployed yet, the tab shows: *"No revision is deployed - add a revision to activate this service."*

### Revision history tab

The **Revision History** tab lists all revisions added to the deployment, sorted from newest to oldest by default.

![](images/revision_history_tab.webp)

Above the table sit a property filter bar and a refresh button. You can narrow the list by **Revision Number**, **Created At**, **Cluster Mode**, **Image**, and **Model Folder**. The **Image** and **Model Folder** values are picked from dropdowns instead of being typed as identifiers, and the resulting filter tag shows the name you selected. The **Model Folder** dropdown lists only model-usage folders, excluding deleted ones, from the same scope as the folder picker in the Add Revision modal, and shows the owning project and the **Invited** label in the same way.

The table includes the following columns:

- **Revision (ID)**: The revision number and its UUID. The revision number is an incrementing integer; lower numbers are older revisions. Click the revision number to open the revision detail drawer.
- **Created At**
- **Runtime**: The serving runtime used in this revision (for example, `vLLM`, `SGLang`, or `Custom`).
- **Cluster Mode**: The clustering layout formatted as "mode / size". Hover over the column header for a description.

The following columns are hidden by default but can be enabled from the column settings:

- **Model Name**, **Image**, **Model Folder**

**Applying a revision and other actions**

Each row has an **Apply** button and a **More** menu.

- **Apply**: Click it to open a confirmation dialog. On confirm, the selected revision becomes the current revision and the deployment begins serving traffic with the new configuration. The previous revision is preserved in the history.
- **New revision based on this**: Available from the **More** menu. It opens the Add Revision modal pre-filled with that revision's settings, so you can quickly modify and redeploy it.
- **Create preset from this**: Available from the **More** menu for superadmins. It opens the [deployment preset](admin_deployment_presets.md#deployment-presets) form prefilled with that revision's values, so you can change what you need and save it as a new preset.

To see what changed between two revisions, select two rows with their checkboxes and click **Compare**, or choose **Compare with current** from a row's **More** menu. The **Compare Revisions** drawer lists the settings that differ between them, grouped by area; turn on **Show unchanged** to list every setting, and **Apply #N** applies the revision that is compared against the current one.

![](images/revision_compare_drawer.webp)

- A green **Current** tag marks the revision that is currently active.
- A yellow **Applying** tag (with a loading spinner) marks a revision that is being applied.
- The **Apply** button is disabled for the currently active revision and any revision that is being applied. It is also unavailable while the deployment is stopped, and while an apply or rollback is already in progress.

Clicking the revision number in any row opens the revision detail drawer, which shows the full configuration of that revision. The drawer also has an **Apply** button and a **New revision based on this** button; the **Apply** button is disabled under the same conditions as in the table.

:::note
The **Runtime Parameters** field also appears in the revision detail drawer for `vLLM` and `SGLang` revisions, showing the same preset parameter values as the Current Revision tab.
:::

### Audit log tab

The **Audit Log** tab shows a chronological record of all actions taken on this deployment. Use it to track who changed the deployment and when.

![](images/audit_log_tab.webp)

## Replicas

The Replicas tab shows the routing nodes that make up the deployment. Replica entries are filtered by a **Running / Terminated** radio control at the top of the tab.

![](images/replica_status_filter.webp)

- **Running**: Shows replicas that are currently provisioning, running, or otherwise active.
- **Terminated**: Shows replicas that have completed their lifecycle.

Each replica row carries three **independent** status fields. They describe different axes and should be read together — a replica can be *Running* in its lifecycle while its health is still *Not Checked*, for example.

- **Lifecycle Status**: Where the replica is in its lifecycle — for example, *Provisioning*, *Warming Up*, *Running*, *Terminating*, or *Terminated*. During **Warming Up**, the replica is inside its startup grace period: it is starting up and waiting for the first successful health check. Failed checks are tolerated during this window; the replica moves to *Running* on the first success, and is terminated if it never succeeds before the window ends. The column header reads **Lifecycle**.
- **Health Status**: The current health of the replica process — *Healthy*, *Unhealthy*, *Degraded*, or *Not Checked*.
   * **Not Checked** means the first health check has not completed yet — the replica is typically still in its **Warming Up** grace period. By itself it does not indicate a problem; read the **Lifecycle Status** to see where the replica is.
- **Traffic Status**: Whether the replica is currently serving requests. A replica can be removed from traffic independently of its health (for example, when it is manually deactivated), which is why traffic is shown as its own status rather than being merged into Health Status.

:::note
The three statuses are independent axes. During the **Warming Up** lifecycle phase a replica is within its startup grace period, and its **Health Status** typically reads *Not Checked* until the first check completes — by itself that does not indicate a problem.
:::

Click the session name in the **Session** column to open the session detail drawer. Click the revision number in the **Revision (ID)** column to open the revision detail drawer.

<a id="replicas-tab-history"></a>

Next to the status tag in the **Lifecycle** column is a history icon button. Click it to open the **Replica Scheduling History** modal for that replica, where you can review the replica's scheduling events filtered by date range, status, and other criteria.

![](images/replica_scheduling_history.webp)

## Auto scaling rules

Auto Scaling Rules automatically increase or decrease the number of replicas for a model service based on live metrics. This conserves resources during low usage and prevents request delays or failures during high usage.

![](images/auto_scaling_rules.webp)

The rule list provides:

- A property filter bar to filter rules by **Created At** and **Last Triggered** datetime ranges.
- Server-side pagination.
- The following columns: **Metric Source**, **Condition**, **Cooldown (s)**, **Step Size**, **Min / Max Replicas**, **Created At**, and **Last Triggered**. The **Step Size** column automatically shows `+`, `−`, or `±` based on the direction derived from the thresholds you have set.
- Per-row edit and delete icons shown next to the condition summary in each row.

Click the `Add Rules` button to open the **Add Auto Scaling Rule** editor. The button is disabled for a deployment you do not own (*"Only the deployment owner can manage this deployment."*) and for a deployment that is stopping or no longer active.

To modify an existing rule, click the edit icon on its row; the **Edit Auto Scaling Rule** editor opens with the rule's values pre-filled. The editor contains the following fields in order:

- **Metric Source**: Select `Kernel` or `Prometheus`.
- **Metric Name**: For `Kernel`, enter a metric name. Common metrics such as `cpu_util`, `mem`, `net_rx`, and `net_tx` are offered as autocomplete suggestions, and you can also type a custom name freely.
- **Metric Name (Prometheus Preset)**: Shown only when **Metric Source** is `Prometheus`. Select a preset from the dropdown; the preset's metric name, query template, and (when defined) **Cooldown (s)** are filled in automatically.
- **Condition**: A segmented control for choosing the scaling direction. It provides three options.

   - **Scale In**: Decreases replicas when the metric falls below a threshold. Sets `Metric < [threshold]`.
   - **Scale Out**: Increases replicas when the metric rises above a threshold. Sets `Metric > [threshold]`.
   - **Scale In & Out**: Automatically scales in or out depending on which side of the configured range the metric crosses. Sets `Metric < Min Threshold` or `Metric > Max Threshold`.

![=472px](images/auto_scaling_condition_selector.webp)

- **Step Size**: A positive integer specifying how many replicas to add or remove per scaling event. The `-`, `+`, or `±` sign is shown automatically based on the selected condition (Scale In / Scale Out / Scale In & Out).

   - Only a minimum threshold is set: `[metric] < [minThreshold]` triggers **Scale In** (replicas decrease when the metric falls below the threshold).
   - Only a maximum threshold is set: `[metric] > [maxThreshold]` triggers **Scale Out** (replicas increase when the metric rises above the threshold).
   - Both thresholds are set: if `[metric] < [minThreshold]`, replicas **scale in**; if `[metric] > [maxThreshold]`, replicas **scale out**.

- **Cooldown (s)**: The time, in seconds, to wait after a scaling event before the next evaluation.
- **Min Replicas** and **Max Replicas**: The lower and upper bounds that auto-scaling enforces on the replica count. Auto-scaling will not reduce the number of replicas below **Min Replicas** or increase it above **Max Replicas**.

![=520px](images/auto_scaling_rules_modal_v2.webp)

## Terminating a deployment

When a deployment is no longer needed, it is recommended to terminate it to free up scheduler resources. To terminate the deployment, open the **More** menu on the **Basic Information** card and select **Delete Deployment**. A typed-confirmation modal appears — type the deployment name to enable the **Delete** button. The terminated deployment then appears in the **Terminated** filter view.

![=520px](images/terminate_model_service_dialog.webp)
