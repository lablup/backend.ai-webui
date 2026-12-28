---
navTitle: Agents and Resource Groups
---

# Agents and Resource Groups

<a id="manage-agent-nodes"></a>

## Manage agent nodes

Superadmins can view the list of agent nodes, currently connected to
Backend.AI, by visiting the Resources page. You can check agent node's IP,
connecting time, actual resources currently in use, etc. From the agent's detail
drawer you can also change its schedulable status and control the agent service itself.

<a id="query-agent-nodes"></a>

### Query agent nodes

![](images/agent_list.webp)

Use the **Connected** / **Inactive** selector to switch between agents that are currently connected and
agents that are not. The Inactive list covers terminated, lost, and restarting agents, each marked with
its status.

![](images/inactive_agent_list.webp)

You can narrow the list with the property filter, which supports **ID**, **Endpoint**, and
**Schedulable**.

Click an agent's ID to open the **Agent Info** drawer, which shows the exact resource usage for that
node. The drawer has two tabs: **Resources**, which breaks the usage down per resource slot, and
**Sessions**, which lists the compute sessions assigned to this agent so you can see what is running on
the node before stopping or restarting it. On the **Sessions** tab, use the **Running** / **Finished**
selector to switch between sessions that still occupy the node's resources and sessions that have
already finished, and click a session name to show that session's details.

![=800px](images/detailed_agent_node_usage_information.webp)

When the experimental **Session resource grid view** feature is enabled in User Settings (refer to the
[Experimental features](user_settings.md#experimental-features) section), the **Sessions** tab also shows a **View
mode** control next to the refresh button that switches between **Table** and **Grid**. The grid
replaces the session table with one cell per session on this agent, colored by that session's live
resource utilization, and follows the current **Running** / **Finished** selection. For a description
of the grid's own controls, refer to the [Session List View](session_page.md#session-list-view-and-refresh) section.

![=800px](images/agent_info_sessions_view_mode.webp)

<a id="control-agent-service"></a>

### Start, stop, or restart an agent

The Agent Info drawer holds a group of action buttons for the agent service itself:

- **Start Agent**: Brings the agent service back up. Available only while the agent is not `ALIVE`.
- **Stop Agent**: Shuts the agent service down. Available only while the agent is `ALIVE`.
- **Restart Agent**: Restarts the agent service.

![=800px](images/agent_watcher_actions.webp)

Each action opens a confirmation dialog that names the affected agent and warns that running sessions on
this agent may be affected. Confirm to send the request; a message reports that the start, stop, or
restart has been requested, and the agent's status is re-read afterwards.

:::warning
These actions act on the agent service on the node, not on a single session. Stopping or restarting an
agent affects every compute session currently running on it. Make sure the node is drained — or that you
accept the impact — before confirming.
:::

   The request is relayed to the agent's watcher daemon. If the watcher is unreachable, or the node is
   not managed in a way that allows the operation, the WebUI reports the failure returned by the agent
   instead of the success message.

<a id="set-schedulable-status-of-agent-nodes"></a>

### Set schedulable status of agent nodes

You may want to prevent new compute sessions from being scheduled to an Agent
service without stopping it. In this case, you can disable the Schedulable
status of the Agent from the **Settings** button in the Agent Info drawer. Then, you can block the
creation of a new session while preserving the existing sessions on the Agent.

The **Settings** button opens the **Agent Settings** dialog. In the same dialog, you can also move the agent
to another resource group by changing the **Resource Group** field.

![](images/agent_settings.webp)

<a id="manage-resource-group"></a>

## Manage resource group

Agents can be grouped into units called resource groups. For example,
let's say there are 3 agents with V100 GPUs and 2 agents with P100 GPUs. You
want to expose two types of GPUs to users separately, then you can group three
V100 agents into one resource group, and the remaining two P100 agents into
another resource group.

To change the resource group of an agent, see
[Set schedulable status of agent nodes](#set-schedulable-status-of-agent-nodes). You can manage the
resource groups themselves in the Resource Group tab of the Resource page.

![](images/resource_group_page.webp)

The **Active** and **Inactive** buttons above the list choose which resource groups are listed, and the
property filter next to them narrows the list by **Name**, **Description**, **Public**, or **Default**.

The **Default** column marks the default resource group. At most one resource group carries the marker,
and an agent that registers without a resolvable resource group name falls back to it.

Each resource group's key-value labels appear in the **Labels** column. Use the row's **Edit labels**
action to change them, or select several resource groups and click **Add labels** to label them in bulk.

<a id="scheduling-methods"></a>

Click a resource group's name to open its [detail drawer](#resource-group-detail-drawer), then use the
**Edit Resource Group** action there to open the edit dialog. In the **Scheduler** field, you can choose
the scheduling method for creating a compute session. Currently, there are four types: `FIFO`, `LIFO`,
`DRF`, and `Fair Share`. `FIFO` and `LIFO` are scheduling methods creating the first- or the
last-enqueued compute session in the job queue. `DRF` stands for Dominant Resource
Fairness, and it aims to provide resources as fair as possible for each user.
`Fair Share` allocates compute resources based on historical usage patterns. For
more details, refer to the [Fair Share Scheduler](admin_scheduler.md#fair-share-scheduler) section.
You can deactivate a resource group by turning off **Active**. Click **Save** to apply your changes.

![=520px](images/modify_resource_group.webp)


The resource group edit dialog contains the following additional fields:

- **Allowed session types**: Since users can choose the type of session, the resource group can allow certain types. You should allow at least one session type. The allowed session types are Interactive, Batch, Inference, and System.
- **App Proxy Server Address**: Sets the App Proxy address for the resource group's Agents to use. If you set a URL in this field, App Proxy will relay the traffic of an app like Jupyter directly to the compute session via Agent bypassing Manager.
- **SFTP Storage Proxies**: The storage proxies used when users in this resource group transfer files to
  their folders over SFTP. The field is available to superadmins and is pre-filled with the proxies that
  currently serve this resource group. Saving synchronizes only this group's membership — it is added to
  the proxies you selected and removed from the ones you cleared, and every other resource group on those
  proxies is left untouched. When no proxy is selected for a group, that group is not restricted to a
  particular proxy.
- **Active**: Toggle the active status of the resource group.
- **Public**: When disabled, the resource group is reserved for system sessions such as SFTP uploads.
  It is hidden from regular users' resource group lists and regular session creation in it is rejected,
  but it stays visible to administrators. Enabling it does not widen access by itself — which domains,
  projects, and keypairs can use the resource group is decided by their respective association
  settings.
- **Pending Timeout**:
  A compute session will be canceled if it stays `PENDING` status for longer
  than the Pending Timeout. When you wish to prevent a session from remaining
  PENDING indefinitely, set this time. Set this value to zero (0) if you do not
  want to apply the pending timeout feature.
- **Retries to skip pending session**:
  The number of retries the scheduler tries before skipping a PENDING session.
  It can be configured to prevent the situation where one PENDING session blocks
  the scheduling of the subsequent sessions indefinitely (Head-of-line blocking,
  HOL). If no value is specified, the global value in Etcd will be used (`num
retries to skip`, default three times).

You can create a new resource group by clicking the **Create Resource Group** button.
Likewise other creating options, you cannot create a resource group with the name
that already exists, since name is the key value.

![=520px](images/create_resource_group.webp)

<a id="delete-resource-group"></a>

### Delete a resource group

Only an inactive resource group can be deleted.

1. Click the **Deactivate** action in the row of the resource group and confirm. You can undo this with the
   **Activate** action in the **Inactive** list.
2. Click the **Inactive** button above the list.
3. Click the **Delete** action in the row of the resource group.
4. Type the name of the resource group to confirm, then click **Delete**.

:::danger
Deleting a resource group is irreversible.
:::

<a id="resource-group-detail-drawer"></a>

### Resource group detail drawer

The detail drawer shows a resource group's settings at a glance and is where you edit them.

![=800px](images/resource_group_detail_drawer.webp)

The **Default Session Options** and **Default Deployment Options** tabs hold the defaults applied to sessions
and deployments created in this resource group when the session or deployment does not set the value itself.
Each section has its own edit action:

- **Session Execution Options**: The image, resources, and start-up settings a session gets by default,
  including the bootstrap script.
- **Scheduler Options**: Priority, preemptible, failure policy, and agent selection policy.
- **Handler Options**: The default timeout and maximum retry count, with per-handler overrides.

The **Default Deployment Options** tab holds **Handler Options** only.

<a id="bulk-edit-resource-groups"></a>

### Edit several resource groups at once

Settings that apply the same way to a set of resource groups can be changed in one pass:

1. Select the resource groups with the row checkboxes. (The checkboxes are available to superadmins.)
2. A selection count appears in the toolbar. Click the **Bulk Edit** (pencil) button next to it.
3. The **Bulk Edit Resource Groups** dialog opens.

![=520px](images/bulk_edit_resource_groups_modal.webp)

An alert at the top of the dialog lists every resource group that will be changed. Below it sits the
**SFTP Storage Proxies** field, pre-filled with the union of the proxies that already serve any of the
selected groups.

- Selecting a proxy puts **every** selected resource group on that proxy.
- Clearing a proxy removes the selected resource groups from it. Because this takes SFTP access away, the
  dialog asks you to confirm before the change is applied, naming the proxies involved.

Resource groups you did not select keep their existing proxy assignments in either case.
