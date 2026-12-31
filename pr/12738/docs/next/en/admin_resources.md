---
navTitle: Resources
---

# Resources

An agent is a machine that runs sessions. A resource group is a set of agents that people choose when they start a session. On this page you check, stop and restart agents, and you create, edit and delete resource groups.

Only superadmins can open it: in the admin console, **Infrastructure** > **Resources**. This page covers the tabs **Agent** and **Resource Group**.

The remaining tab, **Storages**, has [a page of its own](admin_storage.md#storages).

<a id="manage-agent-nodes"></a>

## Agents

<a id="query-agent-nodes"></a>

### Check an agent

1. On the **Agent** tab, choose **Connected** or **Inactive**. **Inactive** lists agents that are lost, restarting or terminated.
2. Click the ID of an agent. **Agent Info** opens.
3. Open **Resources** to see how much of each resource is in use, or **Sessions** to see the sessions on this agent.

![](images/agent_list.webp)

On **Sessions**, **Running** lists the sessions that have not ended, including those still starting, and **Finished** those that have ended. With the [experimental feature](user_settings.md#experimental-features) **Session resource grid view** turned on, you can also show the sessions [as a grid](session_page.md#session-list-view-and-refresh).

<a id="set-schedulable-status-of-agent-nodes"></a>

### Keep new sessions off an agent

Do this before you maintain a machine: running sessions continue, and no new session starts on the agent.

1. In **Agent Info**, click **Settings**. **Agent Settings** opens.
2. Turn off **Schedulable**.
3. Click **OK**.

![=400px](images/agent_settings.webp)

In the same dialog, **Resource Group** moves the agent to another resource group. This is refused while sessions run on the agent.

<a id="control-agent-service"></a>

### Stop, start or restart an agent

These actions control the agent service on the machine, not single sessions.

:::warning
Sessions that are still running on the agent may be affected. While the agent is stopped, their apps cannot be opened. A session that you terminate then ends only when the agent is back. Do not use **Force Terminate**: the session is then recorded as ended, but its programs may still run on the machine.
:::

1. [Keep new sessions off the agent](#set-schedulable-status-of-agent-nodes).
2. In **Agent Info**, open **Sessions** and wait until no session is running. If you cannot wait, tell the owners and terminate the sessions.
3. Click **Stop Agent** or **Restart Agent**. **Stop Agent** works only while the agent is connected.
4. Click **Confirm**.
5. If you stopped the agent, find it under **Inactive** after the maintenance and click **Start Agent**.
6. Turn **Schedulable** on again.

The success message after **Confirm** says only that the request was sent. If the request fails, you see a warning or an error instead. To see whether the agent stopped or started, look for it under **Inactive** or **Connected**.

<a id="manage-resource-group"></a>

## Resource groups

Use resource groups to offer different kinds of machines separately, for example one group for the agents with V100 GPUs and one for those with P100 GPUs.

<a id="create-a-resource-group"></a>

### Create a resource group

1. On the **Resource Group** tab, click **Create Resource Group**.
2. Enter a **Name**. You cannot change it later.
3. Set the other fields. They are described under [resource group settings](#scheduling-methods).
4. Click **Create**.
5. Add agents: change **Resource Group** in the [settings of each agent](#set-schedulable-status-of-agent-nodes). A session cannot start in a group without agents.
6. For a project of another domain, add the group to **Allowed Resource Groups** of the [project](admin_projects.md#manage-projects).

Your current domain can use the new group from the start. If the group is public, that means everyone in the domain, in every project.

![](images/resource_group_page.webp)

To choose which groups you see, click **Active** or **Inactive** above the list. **Default** marks the group that an agent joins when it registers for the first time without the name of a known group. There is at most one, and you cannot change it in the WebUI.

To sort groups with labels of your own, point to the label cell of a row and click **Edit labels**. For several groups, select them and click **Add labels**. Older servers do not have these buttons.

<a id="resource-group-detail-drawer"></a>

### Edit a resource group

1. Click the name of the resource group. **Resource Group Info** opens.
2. Click **Edit Resource Group**.
3. Change the settings.
4. Click **Save**.

<a id="scheduling-methods"></a>

### Resource group settings

![=520px](images/modify_resource_group.webp)

| Setting | What it does |
|---|---|
| **Allowed session types** | The types of sessions that can run here. Choose at least one. A new group starts with **Interactive** and **Batch**. |
| **App Proxy Server Address** | The address of the App Proxy. App traffic, for example of Jupyter, then goes through it straight to the agent and not through the manager. While it is empty, apps of sessions in this group may not open. For a new group, use the address of your other groups. |
| **SFTP Storage Proxies** | The storage proxies whose upload sessions run in this group. With none selected, **Run SFTP server** does not use this group. A group with a proxy selected is no longer offered for other sessions. |
| **Active** | Whether the group can be used. |
| **Public** | Turn it off to keep the group for system sessions such as SFTP uploads. Regular users then no longer see it. Turning it on does not give anyone access: one of the domain, the project or the keypair must allow the group. |
| **Scheduler** | Which waiting session starts next. `FIFO`: the oldest. `LIFO`: the newest. `DRF`: shares the resources as evenly as possible between users. `Fair Share`: the session of the domain, project and user that have used less lately, as set on the [Scheduler page](admin_scheduler.md#fair-share-scheduler). |
| **Pending Timeout** | How long a session can wait, in seconds, before it is cancelled. 0 means no limit. |
| **Retries to skip pending session** | The server keeps this number but does not use it. To limit how often a waiting session is tried, set the number of retries in **Handler Options** of the [default session options](#default-options-of-a-resource-group). |

<a id="default-options-of-a-resource-group"></a>

### Default options

**Resource Group Info** also has the tabs **Default Session Options** and **Default Deployment Options**. Their values apply to new sessions and deployments that do not set the value themselves. Point to a group of options to see its edit button.

![=800px](images/resource_group_detail_drawer.webp)

- **Session Execution Options**: image, resources, cluster mode and start settings, such as the bootstrap script. For batch sessions, also the start time and the time limit.
- **Scheduler Options**: priority and whether a session can be preempted. **Failure Policy** decides what happens when a container does not start, and **Agent Selection Policy** how strictly a chosen agent is used.
- **Handler Options**: the time limit and the number of retries, for all handlers or for single ones. A handler is a step on the server, such as starting or ending a session. Leave the fields empty if you are not sure. For all handlers, an empty field means no limit. For a single handler, an empty field means the value for all handlers. **Default Deployment Options** has only **Handler Options**.

<a id="bulk-edit-resource-groups"></a>

### Set the SFTP proxies of several groups

1. On the **Resource Group** tab, select the groups.
2. Click **Bulk Edit**.
3. In **SFTP Storage Proxies**, select or clear proxies. The field starts with every proxy that at least one of the groups uses.
4. Click **OK**. If you cleared a proxy, confirm with **Remove**.

![=520px](images/bulk_edit_resource_groups_modal.webp)

The proxies in the field then apply to every selected group, and cleared ones are removed from all of them. Other groups keep their proxies.

:::warning
A group with a proxy is no longer offered when people start a session. Select only groups that are meant for uploads.
:::

<a id="delete-resource-group"></a>

### Delete a resource group

Only an inactive group can be deleted, and only while no agent, deployment or session belongs to it. Records of ended sessions count too. Leave a group that has been in use inactive instead. An inactive group accepts no new sessions and no new replicas of deployments. Running sessions go on, and sessions that are already waiting can still start.

:::danger
A deleted resource group cannot be restored.
:::

1. Click **Deactivate** in the row of the group and confirm. Until you delete it, you can undo this with **Activate**.
2. Above the list, click **Inactive**.
3. Click **Delete** in the row of the group.
4. Type the name of the group.
5. Click **Delete**.
