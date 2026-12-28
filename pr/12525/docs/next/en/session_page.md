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

- **My Total Resource Usage**: what you use in all projects together. Hover over the bar below a number to see your limit. If a domain, a project and a keypair limit all apply, the strictest one counts.
- **My Resources in Resource Group**: what you use in one resource group.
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

Click **Export CSV** below the table. The file holds your own sessions of the open tab. To export past sessions, select **Finished** first.

<a id="session-resource-grid"></a>

### Compare sessions in a grid

The grid shows at a glance which sessions use their resources and which sit idle. It is an [experimental feature](user_settings.md#experimental-features): turn on **Session resource grid view** in the user settings. Then select **Grid** next to the refresh button.

![](images/session_resource_grid.webp)

Each session is a block of cells. The color shows how busy it is: neutral below 50%, warning colors from 50%, red from 80%. A dashed outline means the resources are requested but not allocated yet. Hover over a block for a summary, or click it to open the session.

| Control | What it changes |
|---|---|
| **Grid mode** | **Resource**: one cell is one CPU core, one unit of memory or one accelerator. **Kernel**: one cell is one container. |
| **Resource** | The resource to show. An accelerator can have two entries: `util` for its load and `mem` for its memory. |
| **Memory unit** | How much memory one cell stands for, from 1 to 8 GiB. |
| **Metric** | In **Kernel** mode, the measurement that sets the color. |
| **Layout** | **Serpentine** keeps the cells of a session connected across rows. **Word-wrap** starts every row at the left. |

The grid draws at most 100 sessions. In **Resource** mode it leaves out sessions that have none of the selected resource. A notice above the grid tells you when that happens.

<a id="session-detail-panel"></a>

## See the details of a session

Click a session name. The panel shows the environment, the mounted folders, the allocated resources and their usage, and the containers under **Kernels**.

![=799px](images/session_detail.webp)

The buttons at the top right [open apps](session_apps.md#use_session), show the logs and terminate the session. **Reclamation Status** tells you when an [idleness check](session_idle_checks.md#idleness-checks) will end it. A warning appears if the session got fewer resources than you requested.

<a id="session-scheduling-history"></a>

### Find out why a session does not start

A session that stays in **PENDING** or fails to start leaves the reason in its scheduling history.

1. Click the clock icon next to the session status.
2. Look at the top row, which is the latest step. **Phase** and **Message** say what the scheduler tried and what stopped it.
3. If the row has an arrow at its left, click it. The sub-steps show the exact one that failed, with its **Error Code**.

![](images/session_scheduling_history_modal.webp)

**Result** tells you how a step ended. Apart from **SUCCESS** and **FAILURE**, you can see:

| Result | Meaning |
|---|---|
| **NEED_RETRY** | The step has to be tried again. |
| **EXPIRED** | The attempt took too long. |
| **GIVE_UP** | The scheduler stopped trying. |
| **STALE** | The record is out of date. |
| **SKIPPED** | The step was not needed. |

<a id="preemption-statuses"></a>

### Sessions that give way to others

When a job with a higher priority needs resources, the scheduler can take them from a running session. You then see one of these statuses:

- **RESERVED**: the session has reserved resources and waits until they are free.
- **PREEMPTED**: the session was chosen to give up its resources.
- **RESCHEDULING**: the session gave up its resources and is back in the queue. It is scheduled again automatically.

These sessions are listed under **Running**. Hover over the status to read the reason.

<a id="session-audit-log"></a>

### See who did what

The **Audit Log** tab at the bottom of the panel lists the actions on the session: when they happened, who triggered them, from which IP address, and the result. **Denied** means that a policy refused the action, not that it failed.

You can filter the list by result, operation, action, account ID and time. A part of the IP address can be hidden if your administrator set it so.

:::note
The server may show these records only to superadmins. The list is then empty for you.
:::

<a id="query-compute-session-log"></a>

## Read the logs

1. In the session detail panel, click **See Container Logs**.
2. If the session has several containers, select one at the top of the window.

![](images/session_log.webp)

You can search in the log and download it as a text file. The log refreshes every 10 seconds until you choose another interval. To go straight to the log of one container, click the log icon beside its hostname under **Kernels**.

<a id="rename-running-session"></a>

## Rename a session

You can rename your own sessions, except while they are being prepared or restarted.

1. In the session detail panel, click the pencil icon next to the name.
2. Enter a name that follows the [naming rule](sessions_all.md#session-naming-rule).

<a id="delete_session"></a>

## Terminate sessions

:::danger
Files outside mounted folders are deleted when the session ends. Move what you want to keep to a [mounted folder](sessions_all.md#data-and-storage) first.
:::

1. Select the sessions in the list and click **Terminate Session** above it. For a single session, you can also click the power button in its detail panel.
2. In the dialog, click **Terminate**.

![=520px](images/session_destroy_dialog.webp)

Select **Force Terminate** in the dialog only when the status of a session has not changed for an unusually long time. The session is then ended whatever its status is, but its containers can stay on the agent. An administrator may have to remove them by hand.
