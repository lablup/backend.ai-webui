---
navTitle: Manage a Deployment
---

<a id="deployment-detail-page"></a>

# Manage a deployment

On a deployment's own page you check whether it works, switch it to other settings, change how many replicas run, and delete it. To open the page, click the deployment's name on the **Deployments** page.

On this page, only the owner of a deployment can manage its auto-scaling rules and access tokens.

<a id="deployment-alerts"></a>

## Check whether the deployment works

A banner at the top of the page tells you the state and what to do next.

| Banner | What to do |
|---|---|
| **Deployment is ready** | Nothing. To try a language model, click **Test in Chat**. |
| **Private deployment - use an access token to access the endpoint.** | Click **Add Access Token** to [create the first token](deployment_access.md#generating-tokens). |
| **No revision is deployed** | Click **Add Revision** to [add one](deployment.md#add-revision). |
| **The desired replica count is 0** | Click **Edit** and set **Desired Replicas** to 1 or more. |
| **No replicas are available** | If you started the deployment a moment ago, wait. Otherwise see [If a deployment does not start](#deployment-does-not-start). |
| **This deployment belongs to a different project** | Click the button in the banner to switch to that project. You cannot add a revision before you do. |

The address for your apps is **Endpoint URL** in the **Basic Information** card.

![](images/endpoint_detail_visibility.webp)

<a id="deployment-does-not-start"></a>

### If a deployment does not start

1. In the **Replicas** card, select **Terminated**. Replicas that failed are listed here with **Terminated** or **Failed to Start**, not under **Running**. If the list is empty, select **Running**. A replica in **Provisioning** is still waiting to start; go on with step 3.
2. Click the name in the **Session** column, then click **See Container Logs** and read the logs. They usually hold the reason.
3. If there is no session or its logs say nothing, click the history button next to the replica's state. **Replica Scheduling History** shows which step failed, with a message and sometimes an error code. If that does not help either, look at [the scheduling history of the deployment](#scheduling-history).
4. Remove the cause:
   - If a setting is wrong, correct it in [a new revision](#new-revision-based-on-this).
   - If a large model needs longer to load, raise [Startup Grace Period](deployment_settings.md#health-check-and-pre-start-actions) in a new revision. A replica that does not answer within this time is stopped.
   - If there are not enough resources, ask for less in a new revision, or wait until other sessions end.
   - If you do not understand the message, send it to your administrator.

<a id="replicas-tab-history"></a>

![](images/replica_scheduling_history.webp)

<a id="revisions-tab"></a>

## Change what the deployment runs

You cannot edit a revision. To change the model, the image, the resources or the start command, add a new revision and apply it. The older revisions stay in **Revision History**, so you can go back. A deployment keeps its 10 newest revisions and the current one. When you add another, the oldest is deleted. For a deployment made from [a preset](deployment.md#using-a-preset-when-deploying-a-model), the preset can set another number.

When you apply a revision, the old replicas go on answering until new ones are running, unless a preset sets another way. During that time the extra replicas need free resources.

<a id="new-revision-based-on-this"></a>

### Change a few settings

1. In **Revision History**, open the **More** menu of the revision you want to start from.
2. Click **New revision based on this**. The form opens. If it is in **Preset Mode**, switch to **Advanced Mode** to see all values of that revision.
3. Change what you need and click **Add Revision**. The new revision is applied at once, unless you turn off **Apply immediately after adding**.

<a id="revision-history-tab"></a>

### Go back to an earlier revision

1. In **Revision History**, click **Apply** in the row of the revision.
2. Click **Apply** again to confirm. The revision is marked **Applying** while the change is under way, and **Current** when it is done. The list does not update by itself: click its refresh button to see the change.

![](images/revision_history_tab.webp)

**Apply** is disabled for the current revision, for one that is already being applied, and when the deployment is being deleted or has been deleted.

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
2. Set **Desired Replicas**. At 0 the deployment is paused: it answers no requests and keeps its address and its revisions. If it has an [auto-scaling rule](#auto-scaling-rules), delete the rule first, because the rule may add replicas again.
3. Click **Save**.

You can change the name and the tags in the same dialog. If the deployment has an auto-scaling rule, first set **Desired Replicas** to the number that the card shows, because saving always sends the number in the dialog. **Open to Public** is shown there but cannot be changed.

<a id="auto-scaling-rules"></a>

## Scale automatically

A rule adds or removes replicas when a measured value crosses a threshold.

:::warning
**Min Replicas** starts at 0. If you leave it there, a rule with **Scale In** or **Scale In & Out** can remove every replica, and the deployment stops answering. To keep it answering, set **Min Replicas** to 1 or more.
:::

1. In the **Auto-scaling** card, click **Add Rules**.
2. In **Metric Source**, select where the value comes from.
   - **Kernel** measures the replicas themselves. In **Metric Name**, enter `cpu_util` for the CPU use or `mem` for the memory use. Both are measured in percent.
   - **Prometheus** uses a query that an administrator has prepared. Select it from the list.
3. In **Condition**, select when the rule acts, and enter the threshold, for example `80` for 80 percent of the memory:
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

A rule changes **Desired Replicas** in the **Basic Information** card, and that is how many replicas run. The **Edit** dialog still shows the number you set there, so [adjust it before you save](#more-menu-edit-and-delete). **Last Triggered** in the list tells you when a rule last changed the number of replicas. To change or delete a rule, use the buttons next to it.

<a id="terminating-a-deployment"></a>

## Delete a deployment

:::danger
Deleting a deployment stops all its replicas, and its address no longer answers. You cannot undo this. To stop it only for a while, [set **Desired Replicas** to 0](#more-menu-edit-and-delete) instead.
:::

1. In the **Basic Information** card, open the **More** menu and click **Delete Deployment**.
2. Type the name of the deployment.
3. Click **Delete**.

The deployment stays visible under **Terminated** on the **Deployments** page, until a [retention policy](admin_maintenance.md#data-retention) of your administrator deletes it.

<a id="deployment-reference"></a>

<a id="audit-log-tab"></a>

## Reference

To see who changed the deployment and when, open the **Audit Log** tab.

<a id="replicas"></a>

### Replica states

Each replica has three separate states.

| Column | Values | Meaning |
|---|---|---|
| **Lifecycle** | **Provisioning**, **Running**, **Terminating**, **Terminated**, **Failed to Start** | How far the replica has come. |
| **Health Status** | **Healthy**, **Unhealthy**, **Degraded**, **Not Checked** | The last health check. **Unhealthy**: it failed too often in a row, so the replica is usually stopped and replaced soon. Read the logs of its session. **Degraded**: there is no recent check result. The replica may still get requests. **Not Checked** is not an error: no check has finished yet. |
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
