---
navTitle: Sessions
---

<a id="session-page"></a>

# Sessions

On the **Sessions** page you find your compute sessions, see what they use, read their logs, and rename or terminate them. To create one, see [Start a new session](sessions_all.md#start-a-new-session).

![](images/sessions_page.webp)

The page lists only your own sessions in the project selected in the top bar, whatever your role is. Project admins see everyone's sessions under [Project Settings](project_admin.md#project-admin-features), and superadmins on the [admin Sessions page](admin_sessions.md#unified-view-for-pending-sessions).

<a id="resource-summary-panels"></a>

## See how much you use

The panel at the top shows the CPU, memory and AI accelerators in use. To choose what it counts, click the gear icon on the panel and select a view:

- **My Total Resource Usage**: what you use in all projects together. Hover over the bar below a number to see your limit. If limits for the domain, the project and your access key (keypair) all apply, the strictest one counts, so the limit can differ from project to project. To get more, ask your administrator.
- **My Resources in Resource Group**: what you use in one resource group of the selected project.
- **Total Resources in Resource Group**: what everyone uses in that group. Your administrator decides whether you see it.

The [dashboard](dashboard.md#dashboard) explains the numbers.

<a id="session-list"></a>
<a id="session-list-view-and-refresh"></a>

## Find a session

1. Select a type: **All**, **Interactive**, **Batch**, **Inference** or **Upload Sessions**.
2. Select **Running** or **Finished**. Sessions that wait for resources are under **Running**.
3. To narrow the list, add a filter, such as **Session Name** or **Resource Group**.

The list refreshes by itself every 15 seconds. You can choose another interval in the menu next to the refresh button.

To show, hide or reorder columns, click **Table Settings** below the table.

![=420px](images/session_table_settings.webp)

<a id="export-sessions"></a>

### Export the list to a CSV file

Click **Export CSV** below the table. The file holds your own sessions, limited by the type tab and by your choice of **Running** or **Finished**. It ignores the selected project and the filters above the list. To export past sessions, select **Finished** first.

<a id="session-resource-grid"></a>

### Compare sessions in a grid

The grid shows at a glance which sessions use their resources and which sit idle. It is an [experimental feature](user_settings.md#experimental-features): turn on **Session resource grid view** in the user settings. Then select **Grid** next to the refresh button.

![](images/session_resource_grid.webp)

Each session is a block of cells. The color shows how busy it is: neutral below 50%, warning colors from 50%, red from 80%. Gray means that there is no data. A dashed outline means the resources are requested but not allocated yet. Hover over a block for a summary, or click it to open the session.

| Control | What it changes |
|---|---|
| **Grid mode** | **Resource**: one cell is one CPU core, one unit of memory or one accelerator. **Kernel**: one cell is one container. |
| **Resource** | The resource to show. An accelerator can have two entries: **util** for its load and **mem** for its memory. |
| **Memory unit** | How much memory one cell stands for, from 1 to 8 GiB. |
| **Metric** | In **Kernel** mode, the measurement that sets the color. |
| **Layout** | **Serpentine** keeps the cells of a session connected across rows. **Word-wrap** starts every row at the left. |

The grid draws at most 100 sessions. In **Resource** mode it leaves out sessions that have none of the selected resource. A notice above the grid tells you when that happens.

<a id="session-detail-panel"></a>

## See the details of a session

Click a session name. The session detail panel shows the environment, the mounted folders, the allocated resources and their usage, and the containers under **Kernels**.

![=799px](images/session_detail.webp)

The buttons at the top right [open apps](session_apps.md#use_session), show the logs and terminate the session. While an [idleness check](session_idle_checks.md#idleness-checks) applies to a running session, **Reclamation Status** shows the time left until the session is terminated, or how close it is to the threshold. A warning appears if the session got fewer resources than you requested.

<a id="session-scheduling-history"></a>

### See in the scheduling history why a session does not start

A session that stays in **PENDING** or fails to start leaves the reason in its scheduling history.

1. Click the clock icon next to the session status. **Session Scheduling History** opens.
2. Look at the top row, which is the latest step. **Phase** and **Message** say what the scheduler tried and what stopped it.
3. Look at the sub-steps below the row. They show which one failed, with its **Error Code**. If you see none and the row has an arrow at its left, click the arrow.

If resources are short, wait, or start a session with fewer. If you do not understand a message, send it to your administrator.

![](images/session_scheduling_history_modal.webp)

**Result** tells you how a step ended. Apart from **SUCCESS** and **FAILURE**, you can see:

| Result | Meaning |
|---|---|
| **NEED_RETRY** | The step has to be tried again. |
| **EXPIRED** | The attempt took too long. |
| **GIVE_UP** | The step failed too many times. Depending on the step, the session is terminated or goes back to the queue, where its priority may be lower. |
| **STALE** | The record is out of date. |
| **SKIPPED** | The step was not tried this time, for example because there were not enough free resources. The session keeps waiting. |

<a id="preemption-statuses"></a>

### Sessions that give or take resources by priority

When a job with a higher priority needs resources, the scheduler can take them from a running session. You then see these statuses on the sessions involved:

- **RESERVED**: this session has the higher priority. It has reserved resources and waits until the other sessions release them.
- **PREEMPTED**: the session was chosen to give up its resources. Depending on the server settings, it is then terminated or put back in the queue. Either way your running work stops, and files outside a mounted folder are lost.
- **RESCHEDULING**: the session gave up its resources and is back in the queue. It is scheduled again automatically.

These sessions are listed under **Running**. Hover over the status to read the reason.

<a id="session-audit-log"></a>

### See who did what

The **Audit Log** tab at the bottom of the panel lists the actions on the session: when they happened, who triggered them, from which IP address, and the result. **Denied** means that a policy refused the action, not that it failed.

You can filter the list by **Result**, **Action**, **Operation**, **Triggered By** (the ID of the user) and **Time**. Depending on the settings of your administrator, the IP address is partly hidden or missing.

You need read permission for the session to see these records. By default you have it for your own sessions.

<a id="query-compute-session-log"></a>

## Read the logs

1. In the session detail panel, click **See Container Logs**.
2. If the session has several containers, select one at the top of the dialog.

![](images/session_log.webp)

You can search in the log and download it as a text file. The log refreshes every 10 seconds until you choose another interval. To go straight to the log of one container, click the log icon beside its hostname under **Kernels**.

There is no log until the resources of the session are allocated and its containers start. The log stays after the session has ended. If your administrator has old sessions removed automatically, their logs are removed too, so download a log you want to keep. To see why a session does not start, read its [scheduling history](#session-scheduling-history).

<a id="rename-running-session"></a>

## Rename a session

You can rename your own sessions, but only while they are **RUNNING**.

1. In the session detail panel, click the pencil icon next to the name.
2. Enter a name that follows the [naming rule](sessions_all.md#session-naming-rule) and press `Enter`. To cancel, press `Esc`.

<a id="delete_session"></a>

## Terminate sessions

:::danger
Files outside mounted folders are deleted when the session ends. Move what you want to keep to a [mounted folder](sessions_all.md#data-and-storage) first.
:::

1. Select the sessions in the list, then click the power icon (**Terminate Session**) that appears above it. For a single session, you can also click the power button in its detail panel.
2. In the dialog, click **Terminate**.

![=520px](images/session_destroy_dialog.webp)

<a id="force-terminate-a-session"></a>

### Force a stuck session to end

Click the normal **Terminate** first and wait, because removing the containers can take a while. Force the session to end only if its status still does not change for an unusually long time, and ask your administrator first. For a session in **PENDING**, which only waits for resources, the normal **Terminate** is enough. A session in **ERROR** has already ended and cannot be force-terminated.

:::warning
The session is ended without waiting for its containers, which can stay on the agent, the server that ran them. Tell your administrator, who may have to remove them by hand.
:::

1. Select the session in the list and click the power icon above it. If the session is stuck in **TERMINATING**, the button in its detail panel is disabled.
2. In the dialog, select the **Force Terminate** checkbox and click **Force Terminate**.
