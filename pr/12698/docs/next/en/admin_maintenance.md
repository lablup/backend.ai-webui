---
navTitle: Maintenance
---

# Maintenance

Correct usage figures, refresh the list of images, and set how long Backend.AI keeps old data and client IP addresses. Only superadmins can open this page. In the admin console, click **Maintenance** in the sidebar. Everything on this page applies to the whole server.

![](images/maintenance_page.webp)

<a id="server-management"></a>

## Run a maintenance task

On the **Maintenance** tab, click the button of the task. It runs in the background, and a notification shows the progress.

| Task | Button | When you need it |
|---|---|---|
| **Match usage database with current state** | **Recalculate Usage** | The resources shown as in use do not match the running sessions, for example after a network or Docker failure. Only the records are corrected; running sessions go on. |
| **Rescan image list from repository** | **Rescan Images** | New images were pushed to a registered container registry and do not show up yet. Rescanning can take a long time. To rescan one registry only, see [Manage registries](admin_environments.md#manage-docker-registry). |

To write an announcement for all users, see [Publish an announcement](admin_system_settings.md#system-announcement).

<a id="data-retention"></a>

## Set how long data is kept

A retention policy deletes old data of one kind. Data without an enabled policy is kept. The server looks for expired data about once an hour, unless its configuration says otherwise. The WebUI does not show what was deleted.

:::danger
Data that is older than the retention period is deleted for good the next time the server looks for it. This can be at any moment after you save an enabled policy. The **PROJECTS** policy deletes files too. It deletes the personal projects of permanently deleted users and everything still in them. That includes the shared folders, with their files, that an administrator kept when deleting the user. Session records and deployments that are left in the project are deleted too. If a session of the project is still running, the project is deleted only after it ends. First copy the files you still need to a folder that you create yourself.
:::

1. On the **Data Retention Policy** tab, find the row of the [kind of data](#retention-targets). The server starts with a policy for each kind, turned off.
2. Click **Edit** in the row.
3. Enter the **Retention Period (Days)**, 1 or more.
4. Turn on **Enabled**. While it is off, nothing is deleted.
5. Click **Save**.

![](images/admin_data_retention_policy_list.webp)

To remove a policy, click **Delete** in its row and type the name of the target. To create it again, click **Create Policy** and select the kind in **Policy Target**. **Enabled** is already on there: turn it off if nothing may be deleted yet. **PROJECTS** cannot be selected there, so turn that policy off instead of deleting it.

<a id="retention-targets"></a>

### What each policy deletes

Except for **PROJECTS**, a policy deletes only records in the database, not files in storage folders, and sessions and deployments that are running stay.

| Target | What is deleted | The period starts when |
|---|---|---|
| **Logs** | Event logs, audit logs and error logs | the log is written |
| **Login History** | The login history, and login sessions that have ended | the entry is written, or the login session ends |
| **Reconcile History** | The history of how the server scheduled sessions and deployments | the entry last changes |
| **Roles & Invitations** | Inactive roles, and folder invitations that have expired, were declined or were withdrawn | the role is deactivated, the invitation expires or its status last changes |
| **Deployments** | Ended deployments with their revisions, and expired access tokens | the deployment ends or the token expires |
| **Sessions** | Ended sessions | the session ends |
| **Usage Records** | The detailed usage of each container | the recorded time span ends |
| **Usage Buckets** | The usage totals per domain, project and user | the recorded time span ends |
| **PROJECTS** | The personal projects of permanently deleted users, with what is still in them: session records, deployments, and the folders that an administrator kept (files included) | the project last changes, normally when the user is permanently deleted |

<a id="client-ip-masking"></a>

## Mask client IP addresses

Backend.AI stores the IP addresses of clients in the login history and in the audit logs. A masking policy changes an address before it is stored. Addresses that are already stored stay as they are.

1. On the **Client IP Masking** tab, click **Create Policy**.
2. In **Policy Target**, select **Login History**, **Audit Logs**, or **Default** for every target without a policy of its own. Each target can have one policy.
3. In **Masking Mode**, select what is stored:

   | Mode | What is stored |
   |---|---|
   | **None** | The full address |
   | **Truncate** | The first part of the address, the rest as zeros |
   | **Drop** | No address |

4. For **Truncate**, enter how many leading bits to keep, up to 32 in **IPv4 Prefix Length** and 128 in **IPv6 Prefix Length**. Empty fields mean 24 and 48.
5. Click **Create**.

![](images/admin_client_ip_masking_policy_list.webp)

To change a policy, click **Edit** in its row. The target cannot be changed. To remove it, click **Delete** and type the name of the target. The target then follows the **Default** policy. If you delete the **Default** policy, targets without their own policy store full addresses.
