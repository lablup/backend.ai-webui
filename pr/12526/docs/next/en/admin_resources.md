---
navTitle: Resources
---

# Resources

An agent is a machine that runs sessions. A resource group is a set of agents that people choose when they start a session. On this page you look after both.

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

![](images/agent_settings.webp)

In the same dialog, **Resource Group** moves the agent to another resource group.

<a id="control-agent-service"></a>

### Stop, start or restart an agent

These actions control the agent service on the machine, not single sessions.

:::warning
Sessions that are still running on the agent may be affected.
:::

1. [Keep new sessions off the agent](#set-schedulable-status-of-agent-nodes).
2. In **Agent Info**, open **Sessions** and wait until no session is running.
3. Click **Stop Agent** or **Restart Agent**. **Stop Agent** works only while the agent is connected.
4. Click **Confirm**.
5. If you stopped the agent, find it under **Inactive** after the maintenance and click **Start Agent**.
6. Turn **Schedulable** on again.

A message tells you that the request was sent. If the request fails, you see an error message instead.

<a id="manage-resource-group"></a>

## Resource groups

Use resource groups to offer different kinds of machines separately, for example one group for the agents with V100 GPUs and one for those with P100 GPUs.

<a id="create-a-resource-group"></a>

### Create a resource group

1. On the **Resource Group** tab, click **Create Resource Group**.
2. Enter a **Name**. You cannot change it later.
3. Set the other fields. They are described under [resource group settings](#scheduling-methods).
4. Click **Create**.
5. Add agents: change **Resource Group** in the [settings of each agent](#set-schedulable-status-of-agent-nodes).
6. Add the group to **Allowed Resource Groups** of the [projects](admin_projects.md#manage-projects) that should use it.

The new group belongs to your current domain from the start.

![](images/resource_group_page.webp)

**Active** and **Inactive** above the list choose which groups you see. **Default** marks the group that an agent joins when it registers for the first time without the name of a known group. There is at most one, and you cannot change it in the WebUI.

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
| **App Proxy Server Address** | The address of the App Proxy. App traffic, for example of Jupyter, then goes through it straight to the agent and not through the manager. |
| **SFTP Storage Proxies** | The storage proxies whose upload sessions run in this group. With none selected, **Run SFTP server** does not use this group. A group with a proxy selected is no longer offered for other sessions. |
| **Active** | Whether the group can be used. |
| **Public** | Turn it off to keep the group for system sessions such as SFTP uploads. Regular users then no longer see it and cannot start sessions in it. Turning it on does not give anyone access: that depends on the domain, project and keypair. |
| **Scheduler** | Which waiting session starts next. `FIFO`: the oldest. `LIFO`: the newest. `DRF`: shares the resources as evenly as possible between users. `Fair Share`: whoever used less recently, as set on the [Scheduler page](admin_scheduler.md#fair-share-scheduler). |
| **Pending Timeout** | How long a session can wait, in seconds, before it is cancelled. 0 means no limit. |
| **Retries to skip pending session** | How often the scheduler tries one waiting session before it goes on to the next. This keeps a session that does not fit from blocking the others. Empty means the value of the whole installation, normally 3. |

<a id="default-options-of-a-resource-group"></a>

### Default options

**Resource Group Info** also has the tabs **Default Session Options** and **Default Deployment Options**. Their values apply to new sessions and deployments that do not set the value themselves. Point to a part to see its edit button.

![=800px](images/resource_group_detail_drawer.webp)

- **Session Execution Options**: image, resources, cluster mode and start settings, such as the bootstrap script. For batch sessions, also the start time and the time limit.
- **Scheduler Options**: priority and whether a session can be preempted. **Failure Policy** decides what happens when a container does not start, and **Agent Selection Policy** how strictly a chosen agent is used.
- **Handler Options**: the time limit and the number of retries, for all handlers or for single ones. An empty field means no limit. For a single handler, it means the value for all handlers. **Default Deployment Options** has only this part.

<a id="bulk-edit-resource-groups"></a>

### Set the SFTP proxies of several groups

1. On the **Resource Group** tab, select the groups.
2. Click **Bulk Edit**.
3. In **SFTP Storage Proxies**, select or clear proxies. The field starts with every proxy that at least one of the groups uses.
4. Click **OK**. If you cleared a proxy, confirm with **Remove**.

![=520px](images/bulk_edit_resource_groups_modal.webp)

The proxies in the field then apply to every selected group, and cleared ones are removed from all of them. Other groups keep their proxies.

<a id="delete-resource-group"></a>

### Delete a resource group

Only an inactive group can be deleted.

:::danger
A deleted resource group cannot be restored.
:::

1. Click **Deactivate** in the row of the group and confirm. Until you delete it, you can undo this with **Activate**.
2. Above the list, click **Inactive**.
3. Click **Delete** in the row of the group.
4. Type the name of the group.
5. Click **Delete**.
