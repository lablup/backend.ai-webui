---
navTitle: Sessions
---

<a id="admin-sessions"></a>

# Sessions

Superadmins find and end the sessions of all users here. In the admin console, open **Operations** > **Sessions**.

<a id="find-any-session"></a>

## Find a session

1. In the **Sessions** tab, choose a session type above the list, or keep **All**.
2. Choose **Running** for sessions that have not ended yet, including waiting ones, or **Finished**.
3. Narrow the list with the filter, for example by owner email, project, resource group, agent, or creation date.
4. Click a session name to open its [details](session_page.md#session-detail-panel).

To save the list as a file, click **Export CSV** under the table. Some filters do not apply to the file, so it can hold more sessions than the table. Sessions in a few short-lived states, such as **DEPRIORITIZING**, are missing from it.

If you turned on **Session resource grid view** under [experimental features](user_settings.md#experimental-features), you can switch the list to a grid. Each cell is a session, colored by [how much of its resources it uses](session_page.md#session-resource-grid).

<a id="terminate-any-session"></a>

## Terminate sessions

:::danger
Terminating a session cannot be undone. Files outside mounted folders are lost, so tell the owner first.
:::

1. Find the session in the **Running** list.
2. For one session, click **Terminate Session** (power icon) next to its name. For several, select them with the checkboxes and click the same icon above the list.
3. Check that the number of sessions is right and click **Terminate**. The dialog shows a name only if you selected one session.

Click the normal **Terminate** first and wait, because removing the containers can take a while. Use **Force Terminate** in the same dialog only if the status still does not change for an unusually long time. After a forced end, containers can stay on the agents. When you select the **Force Terminate** checkbox, the dialog lists their IDs by agent. Write them down, click the **Force Terminate** button, then connect to those agents, the servers that run the sessions, and remove the containers that are still there. The details of an [agent](admin_resources.md#manage-agent-nodes) show its address.

<a id="unified-view-for-pending-sessions"></a>

## Manage waiting sessions

The **Pending Sessions** tab shows the queue of one resource group.

1. Select a **Resource Group**. The list shows its waiting sessions. The number next to the status is the place in the queue.
2. To see why a session waits, click its name and open the [scheduling history](session_page.md#session-scheduling-history) in the details.

![](images/scheduler_page.webp)

The address of the page keeps the selected group, so you can bookmark or share it.

<a id="change-session-priority"></a>

### Change the priority

The priority of a session decides its place in the queue. A higher number goes first. You can change it only while the session is **PENDING**. If the server tries several times and cannot start the session, it lowers the priority by 10, so the number can become lower than the one you set.

1. Click **Settings** (gear icon) on the session. To change several, select them and click **Settings** above the list.
2. Enter a **Priority** from 0 to 100.
3. Click **Save**.
