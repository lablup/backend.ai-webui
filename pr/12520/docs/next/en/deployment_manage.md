---
navTitle: Manage a Deployment
---

<a id="deployment-detail-page"></a>

# Manage a deployment

On a deployment's own page you check whether it works, switch it to other settings, change how many replicas run, and delete it. To open the page, click the deployment's name on the **Deployments** page.

Only the owner of a deployment can manage its auto-scaling rules and access tokens.

<a id="deployment-alerts"></a>

## Check whether it works

A banner at the top of the page tells you the state and what to do next.

| Banner | What to do |
|---|---|
| **Deployment is ready** | Nothing. To try a language model, click **Test in Chat**. |
| **Private deployment - use an access token to access the endpoint.** | Click **Add Access Token** to [create the first token](deployment_access.md#generating-tokens). |
| **No revision is deployed** | Click **Add Revision** to [add one](deployment.md#add-revision). |
| **The desired replica count is 0** | Click **Edit** and set **Desired Replicas** to 1 or more. |
| **No replicas are available** | Wait if the deployment has only started. Otherwise see [If a deployment does not start](#deployment-does-not-start). |
| **This deployment belongs to a different project** | Click the button in the banner to switch to that project. You cannot add a revision before you do. |

The address for your apps is **Endpoint URL** in the **Basic Information** card.

![](images/endpoint_detail_visibility.webp)

<a id="deployment-does-not-start"></a>

### If a deployment does not start

1. In the **Replicas** card, select **Terminated**. Replicas that failed are listed here with **Failed to Start**, not under **Running**. If the list is empty, select **Running**. A replica in **Provisioning** is still waiting to start; go on with step 3.
2. Click the name in the **Session** column and read the session's logs. They usually hold the reason.
3. If there is no session or its logs say nothing, click the history button next to the replica's state. **Replica Scheduling History** shows which step failed, with an error code and a message.
4. Correct the settings in [a new revision](#new-revision-based-on-this). If a large model needs longer to load, raise **Startup Grace Period**.

<a id="replicas-tab-history"></a>

![](images/replica_scheduling_history.webp)

<a id="revisions-tab"></a>

## Change what the deployment runs

You cannot edit a revision. To change the model, the image, the resources or the start command, add a new revision and apply it. The older revisions stay in **Revision History**, so you can go back. A deployment made from a preset keeps up to 10 of them, unless the preset sets another number.

<a id="new-revision-based-on-this"></a>

### Change a few settings

1. In **Revision History**, open the **More** menu of the revision you want to start from.
2. Click **New revision based on this**. The form opens. If it is in **Preset Mode**, switch to **Advanced Mode** to see all values of that revision.
3. Change what you need and click **Add Revision**. The new revision is applied at once, unless you turn off **Apply immediately after adding**.

<a id="revision-history-tab"></a>

### Go back to an earlier revision

1. In **Revision History**, click **Apply** in the row of the revision.
2. Click **Apply** again to confirm. The revision is marked **Applying** while the change is under way, and **Current** when it is done.

![](images/revision_history_tab.webp)

**Apply** is disabled for the current revision, for one that is already being applied, and when the deployment is stopped.

### Compare two revisions

1. In **Revision History**, select two revisions.
2. Click **Compare**. **Compare Revisions** shows only the settings that differ.
3. To see every setting, turn on **Show unchanged**. If environment values are hidden, turn on **Show values**.

![](images/revision_compare_drawer.webp)

To compare one revision with the current one, open its **More** menu and click **Compare with current**.

A superadmin can turn a revision into a [deployment preset](admin_deployment_presets.md#deployment-presets): open its **More** menu and click **Create preset from this**.

<a id="more-menu-edit-and-delete"></a>

## Change the number of replicas

1. In the **Basic Information** card, click **Edit**.
2. Set **Desired Replicas**. At 0 the deployment is paused: it answers no requests and keeps its address and its revisions.
3. Click **Save**.

You can change the name and the tags in the same dialog. **Open to Public** is shown there but cannot be changed.

<a id="auto-scaling-rules"></a>

## Scale automatically

A rule adds or removes replicas when a measured value crosses a threshold.

:::warning
**Min Replicas** starts at 0. With **Scale In** or **Scale In & Out**, such a rule can remove every replica, and the deployment stops answering. To keep it answering, set **Min Replicas** to 1 or more.
:::

1. In the **Auto-scaling** card, click **Add Rules**.
2. In **Metric Source**, select where the value comes from.
   - **Kernel** measures the replicas themselves. Enter a **Metric Name** such as `cpu_util` or `mem`.
   - **Prometheus** uses a query that an administrator has prepared. Select it from the list.
3. In **Condition**, select when the rule acts, and enter the threshold:
   - **Scale In** removes replicas when the value is below the threshold.
   - **Scale Out** adds replicas when the value is above the threshold.
   - **Scale In & Out** removes them below the lower threshold and adds them above the upper one.
4. Set the remaining fields and click **OK**.

![=520px](images/auto_scaling_rules_modal_v2.webp)

| Field | Meaning | At the start |
|---|---|---|
| **Step Size** | How many replicas are added or removed each time | 1 |
| **Cooldown (s)** | Seconds to wait after a change before the next one | 300, or the value of the Prometheus preset |
| **Min Replicas** | The rule never goes below this number | 0 |
| **Max Replicas** | The rule never goes above this number | 5 |

A rule changes **Desired Replicas** in the **Basic Information** card. The number you set in the **Edit** dialog stays as it was. **Last Triggered** in the list tells you when a rule last did so. To change or delete a rule, use the buttons next to it.

<a id="terminating-a-deployment"></a>

## Delete a deployment

:::danger
Deleting a deployment stops all its replicas, and its address no longer answers. You cannot undo this. To stop it only for a while, set **Desired Replicas** to 0 instead.
:::

1. In the **Basic Information** card, open the **More** menu and click **Delete Deployment**.
2. Type the name of the deployment.
3. Click **Delete**.

The deployment stays visible under **Terminated** on the **Deployments** page.

<a id="deployment-reference"></a>

<a id="audit-log-tab"></a>

## Reference

The **Audit Log** tab lists what was done to this deployment.

<a id="replicas"></a>

### Replica states

Each replica has three separate states.

| Column | Values | Meaning |
|---|---|---|
| **Lifecycle** | **Provisioning**, **Running**, **Terminating**, **Terminated**, **Failed to Start** | How far the replica has come. |
| **Health Status** | **Healthy**, **Unhealthy**, **Degraded**, **Not Checked** | The last health check. **Not Checked** is not an error: no check has finished yet. |
| **Traffic Status** | **Active**, **Inactive** | Whether the replica gets requests. |

![](images/replica_status_filter.webp)

<a id="current-revision-tab"></a>

### Current Revision

This tab shows all settings of the revision that is serving. **Runtime Parameters** and **Runtime Configuration** show `-` when nothing is set. The health check settings are there only if the revision has a health check. [Revision settings](deployment_settings.md#add-revision-field-reference) explains the fields.

![](images/current_revision_tab.webp)

<a id="scheduling-history"></a>

### Scheduling history

If the deployment stays in one state and the replicas do not tell you why, click **Scheduling History** next to **Lifecycle** in the **Basic Information** card. **Deployment Scheduling History** lists what the system did, newest first.

![](images/deployment_scheduling_history.webp)

<a id="scheduling-history-substeps"></a>

If a row has an arrow, click it to see the steps inside, each with its duration, error code and message.
