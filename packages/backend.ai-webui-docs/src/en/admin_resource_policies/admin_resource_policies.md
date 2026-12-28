---
navTitle: Resource Policies
---

<a id="manage-resource-policy"></a>

# Manage resource policies

<a id="keypair-resource-policy"></a>

## Keypair resource policy

In Backend.AI, administrators have the ability to set limits on the total resources available for each keypair, user, and project.
Resource policies enable you to define the maximum allowed resources and other compute session-related settings.
Additionally, it is possible to create multiple resource policies for different needs,
such as user or research requirements, and apply them on an individual basis.

The Resource Policies page allows administrators to view a list of all registered resource policies.
Administrators can review the resource policies established for keypairs, users, and projects directly on this page.
Let's begin by examining the resource policies for keypairs. The infinity symbol (∞)
indicates that no resource restrictions have been applied to those resources.

![](../images/resource_policy_page.webp)

The user account being used in this guide is currently assigned to the default
resource policy. This can be verified in the Credentials tab on the Users page.
You can also confirm that all resource policies are set to default in the Resource Policies panel.

![=520px](../images/credentials.webp)

The keypair resource policy table lists the following columns. Two of them describe how the policy is
applied rather than what it limits:

- **Name**: The policy name. The cell also exposes the inline **Edit** and **Delete** actions.
- **Default For Unspecified**: How the policy behaves when a session requests no explicit CPU or memory.
  `UNLIMITED` allows usage up to the agent node's capacity, while `LIMITED` denies resources unless they
  are set explicitly. In most cases `UNLIMITED` is recommended. Hover the question mark in the column
  header for the same explanation in the UI.
- **Resource Policy**: The resource slots the policy grants.
- **Concurrent Sessions**, **Cluster Size**, **Idle Timeout**, **Max Session Lifetime**, **Storage Nodes**,
  **Max Pending Session Count**, **Max Concurrent SFTP Sessions**: The individual limits described below.
- **Max Pending Session Resource Slots**: The resource slots the policy allows for sessions waiting in the
  `PENDING` status, shown per resource type (`∞` when unlimited). This column is read-only in the WebUI —
  the resource policy dialog does not expose the field.
- **Created At**: The timestamp when the policy was created.

You can use the table's property filter, sorting, and pagination controls to find the policies you need.

On all three tabs of the Resource Policies page, you can export the list to a CSV file. The file contains
the policies that match the current filter, in the current sort order, up to the first 1,000 rows. If more
policies match, a notice tells you how many rows will be exported.

To change a resource policy, click the **Edit** (pencil) action in the Name column of the policy. In the
**Edit Keypair Resource Policy** dialog, every option is editable except for the policy name, which serves
as the primary key for distinguishing resource policies in the list. Uncheck the Unlimited checkbox
at the bottom of CPU, RAM, and fGPU, and set the resource limits to the desired
values. Ensure that the allocated resources are less than the total hardware
capacity. In this case, set CPU, RAM, and fGPU to 2, 4, and 1 respectively.
Click **Save** to apply the changed resource policy.

![](../images/update_resource_policy.webp)

About details of each option in resource policy dialog, see the description below.

- Default For Unspecified: Select `UNLIMITED` or `LIMITED`. A new policy starts with `UNLIMITED`.
  See the column description above for the difference.
- Resource Policy
  - CPU: Specify the maximum amount of CPU cores.
  - Memory: Specify the maximum amount of memory with its unit. The value must be less than 300 PiB.
    It would be good practice to set memory twice as large as the maximum value of GPU memory.
  - CUDA-capable GPU: Specify the maximum amount of physical GPUs. If fractional GPU
    is enabled by the server, this setting has no effect.
  - CUDA-capable GPU (fractional): Fractional GPU (fGPU) is literally split a single
    GPU to multiple partitions in order to use GPU efficiently. Notice that the minimum
    amount of fGPU required is differed by each image. If fractional GPU is not enabled
    by the server, this setting has no effect.

- Sessions
  - Cluster Size: Set the maximum limit for the number of multi-containers or
    multi-nodes that can be configured when creating a session.
  - Session Lifetime (s): Limits the maximum lifetime of a compute session
    from the reservation in the active status, including `PENDING` and
    `RUNNING` statuses. After this time, the session will be force-terminated
    even if it is fully utilized. This will be useful to prevent the session
    from running indefinitely.
  - Max Pending Session Count: Maximum number of compute sessions that can be in
    the `PENDING` status simultaneously.
  - Concurrent Sessions: Maximum number of concurrent compute session per keypair.
    If this value is set to 3, for example, users bound to this resource policy
    cannot create more than 3 compute sessions simultaneously.
  - Idle timeout (s): Configurable period of time during which the user can
    leave their session untouched. If there is no activity at all on a
    compute session for idle timeout, the session will be garbage collected
    and destroyed automatically. The criteria of the "idleness" can be
    various and set by the administrators.
  - Max Concurrent SFTP Sessions: Maximum number of concurrent SFTP sessions.

- Folders
  - Allowed hosts: Backend.AI supports many NFS mountpoint. This field limits
    the accessibility to them. Even if a NFS named "data-1" is mounted on
    Backend.AI, users cannot access it unless it is allowed by resource policy.

In the keypair resource policy list, check that the **Resource Policy** value of the default
policy has been updated.

![=527px](../images/keypair_resource_policy_update_check.webp)

You can create a new resource policy by clicking the **Create** button at the top right of the table.
Each setting value is the same as described above.

To create a resource policy and associate it with a keypair, go to the
Credentials tab of the Users page, click the **Edit** (pencil) action located in the
**User ID** column of the desired keypair, and select the policy in the
**Resource Policy** field.

You can also delete a resource policy by clicking the trash can icon
in the Name column. When you click the icon, a confirmation dialog appears. Type the
policy name in the confirmation field, then click the `Delete` button to erase.

![=520px](../images/resource_policy_delete_dialog.webp)

:::note
If there's any users (including inactive users) following a resource policy to be deleted,
deletion may not be done. Before deleting a resource policy, please make sure that
no users remain under the resource policy.
:::

If you want to hide or show specific columns, click the `Setting (Gear)` at the bottom right of the
table. This will bring up a dialog where you can select the columns you want to display.

![=420px](../images/keypair_resource_policy_table_setting.webp)

<a id="user-resource-policy"></a>

## User resource policy

Backend.AI supports user resource policy management. While each
user can have multiple keypairs, a user can only have one user resource policy. In the user
resource policy page, users can set restrictions on various settings related to folders such as
Max Folder Count and Max Folder Size, as well as individual resource limits like Max Session
Count Per Model Session and Max Customized Image Count.

![](../images/user_resource_policy_list.webp)

The table shows the limits of each policy, which are described below. The **Name** column has the inline
**Edit** and **Delete** actions. Use the column-settings control
to hide the columns you do not need; your choice is kept per browser.

Sorting and paging are evaluated on the server, so the tab stays responsive on
clusters with many policies. Click a column header to change the sort order, and
use the pager below the table to move through the results.

To create a new user resource policy, click the **Create** button.

![=520px](../images/create_user_resource_policy.webp)

- Name: The name of the user resource policy.
- Max Folder Count: The maximum number of folders that the user can create.
  If the user's folder count exceeds this value, user cannot create a new folder.
  If set to Unlimited, it is displayed as "∞".
- Max Folder Size: The maximum size of the user's storage space. If
  user's storage space exceeds this value, user cannot create a new data
  folder. If set to Unlimited, it is displayed as "∞".
- Max Concurrent Logins: The maximum number of concurrent login sessions allowed for the user.
  If set to Unlimited, it is displayed as "∞".
- Max Session Count Per Model Session: The maximum number of available sessions per model
  service created by a user. Increasing this value can put a heavy load on the session
  scheduler and potentially lead to system downtime, so please caution when
  adjusting this setting.
- Max Customized Image Count: The maximum number of customized images that
  user can create. If user's customized image count exceeds this value,
  user cannot create a new customized image. If you want to know more about customized
  images, please refer to the [My Environments](#my-environments) section.

To change an existing policy, click the **Edit** (pencil) action in the Name column; the dialog is titled
**Edit User Resource Policy** and its submit button reads **Save**. To delete one, click the **Delete**
(trash can) action and type the policy name to confirm.

:::note
Changing a resource policy may affect all users who use that policy, so use
it with caution.
:::

Similar to keypair resource policy, users can select and display only columns users want by
clicking the `Setting (Gear)` button at the bottom right of the table.

<a id="project-resource-policy"></a>

## Project resource policy

Backend.AI supports project resource policy management. Project
resource policies manage storage space (quota) and folder-related limitations for projects.

When clicking the **Project Resource Policy** tab of the `Resource Policies` page, you can see the list of project
resource policy.

![](../images/project_resource_policy_list.webp)

In the project resource policy table, you can review the policy list and use the inline **Edit** and
**Delete** actions for each item. You can also use the table's property filter, sorting, and pagination
controls to find policies quickly.

To create a new project resource policy, click the **Create** button at the top right of the table.

![=520px](../images/create_project_resource_policy.webp)

- **Name**: The name of the project resource policy.
- **Max Folder Count**: The maximum number of project folders that an administrator can create.
  If the project folder count exceeds this value, the administrator will not be able to create
  a new project folder. If set to Unlimited, it will be displayed as "∞".
- **Max Folder Size**: The maximum size of the project's storage space. If the project's storage
  space exceeds this value, the administrator cannot create a new project folder. If set to
  Unlimited, it is displayed as "∞".
- **Max Network Count**: The maximum number of networks that can be created for the project. If set to Unlimited, it is displayed as "∞".

The meaning of each field is similar to the user resource policy. The difference is that the
project resource policy is applied to the project folders, while the user resource policy is
applied to the user folders.

If you want to make changes, click the **Edit** (pencil) action in the Name column; the dialog is titled
**Edit Project Resource Policy** and its submit button reads **Save**. Resource policy
names cannot be edited. To delete a policy, click the **Delete** (trash can) action and type the policy name to confirm.

:::note
Changing a resource policy may affect all projects that use that policy,
so use it with caution.
:::

You can select and display only the columns you want by clicking the `Setting (Gear)` button at the
bottom right of the table.
