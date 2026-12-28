---
navTitle: Session Page
---

<a id="session-page"></a>

# Session Page

In Backend.AI, a `session` represents an isolated compute environment where users can run code, train models, or perform data analysis using allocated resources.
Each session is created based on user-defined configurations such as runtime image, resource size, and environment settings.
Once started, the session provides access to interactive applications, terminals, and logs, allowing users to manage and monitor their workloads efficiently.

![](images/sessions_page.webp)

<a id="resource-summary-panels"></a>

## Resource summary panels

At the top of the 'Sessions' page, you can find panels displaying your computing resources such as CPU, RAM, and AI Accelerators.
Different panel views — **My Total Resource Usage**, **My Resources in Resource Group**, and **Total Resources in Resource Group** — can be selected depending on
the information needed. Click the settings (gear) icon in the panel header and pick a view under **Panel Settings**.

![=250px](images/panel_settings.webp)

The **My Total Resource Usage** panel shows the resources you are currently using across all projects.
To check the limit that applies to a resource, hover over the status bar below its number. When several limits apply
(domain, project, or keypair), the most restrictive one takes effect.

For more detailed information about resource panels and their metrics, please refer to the [dashboard](dashboard.md#dashboard) page.

<a id="session-list"></a>

## Session list

The personal Sessions page displays only your own active and completed compute sessions.
You can filter sessions by type — `All`, `Interactive`, `Batch`, `Inference`, or `Upload Sessions` — and switch between
`Running` and `Finished` tabs to manage sessions.

:::note
The personal Sessions page shows only the sessions of the project selected with the project selector in the top bar — its address is
`/project/<project name>/session` — and it always shows only your own sessions, regardless of your role.
To view and manage sessions across all users in a project, use the **Sessions** page under
**Project Settings** in the sidebar.
:::

By default, you can view the following columns: session name, status, allocated resources (AI Accelerators, CPU, Memory),
and elapsed time.
Additional columns can be shown or specific ones hidden by clicking the `Settings` button at the bottom right of the table to customize the view.
Within the column settings dialog, you can also drag columns to change the order in which they appear in the table.

![=420px](images/session_table_settings.webp)

:::tip
You can view the detailed scheduling history for each session from the
session detail panel. This helps you understand scheduling decisions, delays, and failures. For more details,
refer to [Session Scheduling History](#session-scheduling-history).
:::

:::note
The **Launch** button on the session launcher creates one session by default.
To launch several sessions with the same configuration in one go, click the
more (`...`) icon next to the **Launch** button to open its dropdown menu and
select **Launch Multiple Sessions**. See [Confirm and Launch](sessions_all.md#confirm-and-launch)
for details.
:::

:::note
You can export the session list as a CSV file using the download button in the session list toolbar.
Exporting is available to every user, not only to administrators — each user can export their own session history.
The CSV export from the personal Sessions page always includes only your own sessions.
:::

<a id="session-list-view-and-refresh"></a>

## Session List View

The session list groups your sessions into type tabs — **All**, **Interactive**,
**Batch**, **Inference**, and **Upload Sessions** — and each tab carries a
**Running** / **Finished** switch and a property filter for **Session Name**,
**Resource Group**, and **Agent**.

<a id="session-resource-grid"></a>

### Resource grid view

When the experimental **Session resource grid view** feature is enabled in User
Settings, a **View mode** toggle appears above the list, next to the refresh
button, and switches the list between **Table** and **Grid**. Refer to the
[Experimental features](user_settings.md#experimental-features) section for how to turn the
feature on. The grid uses the same type tabs, **Running** / **Finished** switch,
and property filter as the table, so you can narrow the list first and then
switch the view mode.

![](images/session_resource_grid.webp)

In the grid, each session is drawn as a plate of small cells whose color
reflects the live utilization of the session: a neutral fill below 50%,
progressively stronger warning colors between 50% and 80%, and a red fill at
80% or above. A session that reports no live data — one that is not running
yet, for example — keeps the **No data** color, and a session whose resources
are still only requested is drawn with a dashed outline. The legend above the
grid explains each color.

Hover a plate to see a summary of that session: its status, type, cluster mode,
resource group, image, start time and elapsed time, the utilization of each
allocated resource, and its disk I/O. Click the plate to open the session
detail panel.

The controls above the grid decide what a single cell stands for:

- **Grid mode**: **Resource** draws one cell per unit of a single selected
  resource, while **Kernel** draws one cell per kernel of the session.
- **Resource** (Resource mode only): The resource to visualize — **CPU**,
  **Memory**, or any accelerator the listed sessions use. One cell is one CPU
  core, one memory unit, or one accelerator device, and a fractional
  accelerator share is drawn as a partially filled cell. Accelerators that
  report device memory offer two entries, one for utilization (`util`) and one
  for device memory (`mem`).
- **Memory unit** (Resource mode, memory resources only): How much memory a
  single cell stands for — 1, 2, 4, or 8 GiB.
- **Metric** (Kernel mode only): The live statistic used to color the kernel
  cells. When none of the listed sessions reports live metrics, the selector is
  disabled and shows **No live metrics**.
- **Layout**: **Serpentine** runs every other row in the opposite direction, so
  the cells of a session that wraps stay connected; **Word-wrap** starts every
  row at the left edge instead.

Notices above the grid explain what the grid leaves out:

- When the current filter matches more sessions than the grid draws, only the
  first 100 sessions are shown and a notice reports the total.
- In Resource mode, sessions that hold none of the selected resource are hidden
  and a notice reports how many were hidden.

<a id="session-detail-panel"></a>

## Session detail panel

For detailed information on the session, click the session name in the session list.
The session details panel shows the information of the session, such as the
session ID, user ID, status, type, environments, mount information, resource allocation, reserved time,
elapsed time, agent, cluster mode, resource usage including network I/O, and kernel information.

Click the `Log` button next to the `Hostname` in `Kernels` to view the logs of that kernel directly.

![=799px](images/session_detail.webp)

To find out why a session stays in `PENDING` or has failed to start, check its scheduling history.

A clock icon button appears next to the session status tag
in the session detail panel. Clicking this icon opens the Session Scheduling History modal, which provides
a detailed log of all scheduling decisions the system made for the session. For more information, refer to
the [Session Scheduling History](#session-scheduling-history) section.

![](images/session_scheduling_history_button.webp)

<a id="preemption-statuses"></a>

### Preemption statuses

A session can also appear in the `RESERVED`, `PREEMPTED`, and `RESCHEDULING`
statuses. The scheduler uses them when it has to free resources for a
higher-priority job:

- `RESERVED`: The session holds a resource reservation and is waiting for the
  resources it needs to be freed.
- `PREEMPTED`: The session was selected for preemption so that a higher-priority
  job can use its resources.
- `RESCHEDULING`: The session was preempted and returned to the queue, and will be
  scheduled again automatically.

A session in any of these three statuses still occupies resources, so it is listed
under **Running**, not **Finished**.

When the scheduler records one of its preemption reasons on a session, hovering
the session status tag shows that reason in plain language instead of the raw
internal value:

| Reason | Description |
|--------|-------------|
| `PREEMPTED_BY_SCHEDULER` | This session was terminated by the scheduler to free resources for a higher-priority job. |
| `preempted-by-reservation` | This session was selected for preemption to free resources for a higher-priority job. |
| `preemption-reservation` | This session holds a resource reservation and is waiting for the resources to be freed. |
| `RESCHEDULED` | This session was preempted and returned to the queue; it will be scheduled again automatically. |

<a id="session-scheduling-history"></a>

### Session scheduling history

The Session Scheduling History modal provides transparency into the internal scheduling lifecycle of a
compute session. It displays a detailed record of every scheduling phase the session went through,
including status transitions, results, retry attempts, and any errors encountered. This is particularly
useful for understanding why a session is delayed, stuck in `PENDING`, or has failed to start.

![](images/session_scheduling_history_modal.webp)

#### Filter bar

At the top of the modal, a filter bar allows you to narrow down the scheduling history records. You can
filter by the following properties:

- **ID**: Filter by history record ID (UUID, exact match)
- **Phase**: Filter by scheduling phase name
- **Result**: Filter by result type (SUCCESS, FAILURE, STALE, NEED_RETRY, EXPIRED, GIVE_UP, SKIPPED)
- **From Status**: Filter by the session status before the scheduling step
- **To Status**: Filter by the session status after the scheduling step
- **Error Code**: Filter by error code
- **Message**: Filter by message content
- **Created At**: Filter by the record creation time
- **Updated At**: Filter by the record update time

A refresh button is also available next to the filter bar to reload the scheduling history data.

#### History table

The scheduling history table displays records with the following columns:

- **Updated At**: When this record was last updated
- **Created At**: When this record was created
- **Phase**: The name of the scheduling phase
- **Result**: The outcome of this scheduling step, shown as a color-coded badge
- **From Status**: The session status before this scheduling step
- **To Status**: The session status after this scheduling step
- **Attempts**: How many times this scheduling step was attempted
- **Message**: A summary message for this scheduling step

You can sort the table by the **Created At** or **Updated At** columns to view records in your
preferred order.

#### History table pagination

The scheduling history table is paginated with offset-based pagination. The default page size is 10
records per page. Changing a filter or the sort order automatically resets the view back to page 1.

#### Expandable sub-steps

Some history records contain detailed sub-steps. When sub-steps are available, an expand arrow appears
on the left side of the row. Click it to reveal a nested table showing the individual sub-steps of
that scheduling phase.

![](images/session_scheduling_history_substeps.webp)

The sub-steps table includes the following columns:

- **Step**: The name of the sub-step
- **Result**: The outcome of the sub-step, shown as a color-coded badge
- **Error Code**: A specific error code if the step failed
- **Message**: Detailed information or error description
- **Started At**: When the sub-step began
- **Ended At**: When the sub-step completed

#### Result badge colors

Each scheduling step and sub-step displays a color-coded result badge indicating its outcome:

| Result | Color | Meaning |
|--------|-------|---------|
| SUCCESS | Green | The step completed successfully |
| FAILURE | Red | The step failed |
| STALE | Gray | The record is stale or outdated |
| NEED_RETRY | Yellow | The step needs to be retried |
| EXPIRED | Red | The scheduling attempt expired |
| GIVE_UP | Red | The system gave up on scheduling |
| SKIPPED | Gray | The step was skipped |

<a id="session-audit-log"></a>

### Session audit log

The **Audit Log** tab appears at the bottom of the session detail panel alongside the **Kernels**
tab. It provides a chronological record of every action taken on the session — such as status
changes, resource modifications, and administrative operations — along with who triggered each
action and when.

![=799px](images/session_audit_log.webp)
<!-- TODO: Capture screenshot showing the Client IP column (FR-3661) -->

:::note
The Audit Log is enforced by the backend and may be visible only to superadmins. Regular users
may see an empty result even when the tab is accessible.
:::

#### Audit log columns

The Audit Log table includes the following columns:

- **Triggered By**: The email address and account ID of the actor who initiated the action
- **Client IP**: The IP address the action was requested from, shown exactly as the server
  reports it. It may be partially masked by the administrator's client IP masking policy,
  or `-` when it was not recorded
- **Operation**: The type of action performed (for example, session creation, termination, or
  resource change)
- **Action**: The name of the action that wrote the record
- **Result**: The outcome of the action (**Success**, **Failed**, **Denied**, **Running**, or
  **Unknown**). **Denied** means the action was deliberately rejected by policy rather than
  having failed with an error
- **Time**: When the action occurred

#### Audit log filters

Use the filter bar above the table to narrow down the log entries:

- **Result**: Filter by action outcome (**Success**, **Failed**, **Denied**, **Running**, **Unknown**)
- **Operation**: Search by operation name or keyword
- **Action**: Search by action name or keyword
- **Triggered By**: Search by actor ID
- **Time**: Filter by a date-range picker

A **Refresh** button reloads the log. The audit log query is deferred and sent only the first time
you activate the **Audit Log** tab.

## Query compute session log

Users can view the log of the compute session by clicking the `See Container Logs`
icon in the session detail panel.

![](images/session_log.webp)

The log window provides the following controls above the log view:

- **Kernel selector**: Choose which kernel of the session to read. For a
  single-container session there is only one entry; for a cluster session, each
  container is listed by its hostname with the first characters of its ID.
- **Download**: Save the currently displayed log to a text file.

You can also search within the displayed log using the search box built into the
log view.

<a id="rename-running-session"></a>

## Rename running session

Name of the active session can be changed. Click the `Edit` button in the session detail
panel to change the session name.
New session name should also follow the [the authoring rule](sessions_all.md#session-naming-rule).

![](images/session_renaming.webp)

<a id="delete_session"></a>

## Delete a compute session

To terminate a specific session, simply click on the red power button and click
`Terminate` button in the dialog. Since the data in the folder inside the compute
session is deleted as soon as the compute session ends, it is recommended to
move the data to the mounted folder or upload it to the mounted folder from the
beginning. To terminate several sessions at once, select them with the checkboxes
in the session list and click the `Terminate Session` button above the list.

![=520px](images/session_destroy_dialog.webp)

:::warning
Checking **Force Terminate** in the dialog terminates or cancels the session
regardless of its current status. Use it only when the status of a session
does not change for an unreasonably long time. The actual containers on the
agents are not deleted, so manual cleanup may be required.
:::
