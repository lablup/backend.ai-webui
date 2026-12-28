---
navTitle: Sessions
---

<a id="admin-sessions"></a>

# Sessions

Superadmins find and end the sessions of all users here. In the admin console, open **Operations** > **Sessions**.

<a id="find-any-session"></a>

## Find a session

The **Sessions** tab lists the sessions of all users.

1. Choose a session type above the list, or keep **All**.
2. Choose **Running** for sessions that have not ended yet, including waiting ones, or **Finished**.
3. Narrow the list with the filter, for example by owner email, project, resource group, agent, or creation date.
4. Click a session name to open its [details](session_page.md#session-detail-panel).

To save the list as a file, use the CSV export under the table. It keeps your filter, but skips conditions the export does not support. The file can then hold more sessions than the table, never fewer.

If you turned on **Session resource grid view** under [experimental features](user_settings.md#experimental-features), you can switch the list to a grid. Each cell is a session, colored by [how much of its resources it uses](session_page.md#session-resource-grid).

<a id="terminate-any-session"></a>

## Terminate sessions

:::danger
Terminating a session cannot be undone. Files outside mounted folders are lost, so tell the owner first.
:::

1. In the **Running** list, select the sessions with the checkboxes.
2. Click **Terminate Session** (power icon) next to the number of selected sessions.
3. Check that the number of sessions is right and click **Terminate**. The dialog shows a name only if you selected one session.

Use **Force Terminate** in the same dialog only when the status of a session has not changed for an unreasonably long time. It does not delete the containers. The dialog lists them with their agents, so that you can remove them there yourself.

<a id="unified-view-for-pending-sessions"></a>

## Manage waiting sessions

The **Pending Sessions** tab shows the queue of one resource group.

1. Select a **Resource Group**. The list shows its waiting sessions. The number next to the status is the place in the queue.
2. To see why a session waits, click its name.

![](images/scheduler_page.webp)

The address of the page keeps the selected group, so you can bookmark or share it.

<a id="change-session-priority"></a>

### Change the priority

The priority of a session decides its place in the queue. You can change it only while the session is **PENDING**.

1. Click **Settings** (gear icon) on the session. To change several, select them and click **Settings** above the list.
2. Enter a **Priority** from 0 to 100.
3. Click **Save**.
