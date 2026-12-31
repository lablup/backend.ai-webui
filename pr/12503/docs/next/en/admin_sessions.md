---
navTitle: Sessions of All Users
---

<a id="unified-view-for-pending-sessions"></a>

# Unified view for pending sessions

The Admin Session page has two tabs. **Sessions** lists every compute session in the cluster, and
**Pending Sessions** provides a unified view of all pending sessions within a
selected resource group. The index number displayed next to the status indicates the queue position in
which the session will be created once sufficient resources become available.

![](images/scheduler_page.webp)

Use the **Resource Group** selector above the list to choose which group's pending queue is shown. It
is searchable and lists every active resource group in the cluster, sorted by name. Your choice is kept in the page URL as a `resourceGroup` query
parameter, so you can bookmark or share the tab and come back to the same group; if the URL names a
group that no longer exists or is no longer active, the first active resource group is shown instead.

Similar to the Session page, you can click the session name to open a drawer that
displays detailed information about the session.

The pending session list also shows each session's **Priority**, which orders the pending queue. To
change it, click the **Settings** (gear) action on a session row, or select one or more pending
sessions with the checkboxes and click the **Settings** button above the list. Either way, the
**Session Settings** dialog opens; set **Priority** to a value between 0 and 100 and click **Save**. A
message confirms that the session priority has been successfully updated. Priority can only be changed
while a session is in the `PENDING` status.

On the **Sessions** tab, you can use the property filter to narrow the list — by **Session ID** when
needed, by the session's owner (email or full name), by its project, and by session
attributes such as result, cluster mode, priority, and creation or termination time.

Exporting the list as a CSV file applies the property filter currently in effect, so you can narrow the
list first and export only the sessions you need. Filter conditions the export does not support are
ignored, so the exported file may contain more sessions than the table shows, never fewer.

When the experimental **Session resource grid view** feature is enabled in User Settings (refer to the
[Experimental features](user_settings.md#experimental-features) section), the **Sessions** tab shows a **View mode**
control next to the refresh button that switches between **Table** and **Grid**. The grid displays one
cell per session, colored by that session's live resource utilization. For a description of the grid's
own controls, refer to the [Session List View](session_page.md#session-list-view-and-refresh) section.
