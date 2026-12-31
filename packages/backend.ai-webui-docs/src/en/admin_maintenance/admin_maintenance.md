---
navTitle: Maintenance
---

# Maintenance

<a id="server-management"></a>

## Server management

Go to the Maintenance page and you will see the server management actions, grouped by purpose. A search
bar at the top of the page filters the list when you are looking for a specific entry.

![](../images/maintenance_page.webp)

**Fix**

- **Match usage database with current state**: Occasionally, due to unstable network connections or
  container management problem of Docker daemon, there may be a case where the
  resource occupied by Backend.AI does not match the resource actually used by
  the container. In this case, click **Recalculate Usage** to manually
  correct the resource occupancy.

**Images / Environment**

- **Rescan image list from repository**: Click **Rescan Images** to update image meta information from
  all registered Docker registries. It can be used when a new image is pushed to a
  Backend.AI-connected docker registry. The scan can take a long time; progress is reported in the
  notification area.

:::note
We will continue to add other settings needed for management, such as
removing unused images or registering periodic maintenance schedules.
:::

<a id="system-announcement"></a>

### System announcement

Superadmins can publish a short message that every user sees as a banner at the top of
every page — for example, a planned maintenance window. The announcement is written in Markdown and is
managed entirely from the WebUI, whether or not one has been published before.

Open the editor in either of two ways:

- From the **System Settings** tab of the System Settings page, click **Edit Announcement** in the
  **System announcement** row. This works even when no announcement exists yet, so it is the way to
  publish the first one.
- From the announcement banner itself, when one is already published. Because the banner sits at the top
  of every page, a superadmin can open the editor from anywhere in the WebUI.

![](../images/announcement_edit_modal.webp)

Enter a **Title** for the announcement — a short line of plain text that the banner always shows. The
message below it is optional; readers see it when they expand the banner. You write it in two panes:

- **Message**: A code editor where you type the message directly in Markdown syntax — for example,
  `**bold**`, `# Heading`, or `- item`. Markdown syntax is highlighted and long lines wrap to fit the
  pane.
- **Preview**: A live rendering of the message exactly as users will see it, updated as you type.

The footer holds four actions:

- **Publish**: Saves the announcement and makes the banner visible to every user. Other users see the
  change after they reload the page.
- **Save as Draft**: An option in the **Publish** menu. It saves the announcement without showing it to
  users, and the dialog marks a saved draft as a **Draft**.
- **Cancel**: Closes the dialog without saving.
- **Delete**: Removes the published announcement so the banner disappears for everyone. A confirmation
  dialog appears first.

<a id="data-retention"></a>

### Data retention

Superadmins can control how long Backend.AI keeps each target's data on the **Data Retention Policy** tab of
the Maintenance page. Only targets with an enabled policy have data past its retention period cleaned up.
The available policy targets are Logs, Login History, Reconcile History, Roles & Invitations, Deployments,
Sessions, Usage Records, and Usage Buckets.

![](../images/admin_data_retention_policy_list.webp)

- **Create Policy**: Click **Create Policy**, choose a **Policy Target**, enter a retention period of at least
  1 day, and choose whether the policy is enabled. Only one policy can exist per target.
- **Edit**: Use the edit action in the row to change the **Policy Target**, the retention period, or the
  enabled setting.
- **Delete**: Use the delete action in the row.

<a id="client-ip-masking"></a>

### Client IP masking

Superadmins can set how client IP addresses are masked before they are stored on the **Client IP Masking**
tab of the Maintenance page. The available policy targets are Default, Login History, and Audit Logs. A
target without its own policy follows the Default policy, and when there is no Default policy the
addresses are stored as observed.

![](../images/admin_client_ip_masking_policy_list.webp)

- **Create Policy**: Click **Create Policy**, choose a **Policy Target**, and choose a **Masking Mode**.
  Only one policy can exist per target.
   * None: Client IPs are stored as observed.
   * Truncate: Host bits are zeroed, keeping only the network prefix. Set the **IPv4 Prefix Length** and
     **IPv6 Prefix Length** to choose how many leading bits are kept.
   * Drop: No client IP is recorded.
- **Edit**: Use the edit action in the row to change the masking mode or the prefix lengths.
- **Delete**: Use the delete action in the row. The target then falls back to the Default policy.
