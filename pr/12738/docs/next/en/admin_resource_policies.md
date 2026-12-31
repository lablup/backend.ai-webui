---
navTitle: Resource Policies
---

<a id="manage-resource-policy"></a>

# Resource Policies

A resource policy limits what a keypair, a user or a project can use. A keypair is an API key of a user, who can have several. To give people different limits, create several policies and assign each one where it fits.

Superadmins manage policies here. In the admin console, open **Operations** > **Resource Policies**.

There are three kinds of policy, one on each tab.

| Tab | Assigned to | Limits |
|---|---|---|
| **Keypair Resource Policy** | A keypair | Resources, sessions and storage hosts |
| **User Resource Policy** | A user, however many keypairs they have | Logins, sessions of a model service, customized images, and folders created without naming a project |
| **Project Resource Policy** | A project, such as the personal project of a user | Folders and networks of the project |

![](images/resource_policy_page.webp)

In the lists, `∞` means that there is no limit.

<a id="create-a-resource-policy"></a>

## Create a policy

1. Open the tab of the kind of policy you need.
2. Click **Create**.
3. Enter a **Name**. You cannot change it later.
4. Set the limits. They are described below for each kind: [keypair](#keypair-resource-policy), [user](#user-resource-policy) and [project](#project-resource-policy).
5. Click **Create**.

A new policy limits nobody until you assign it. A new user normally starts with the policies named `default`, so changing those affects many people.

- **Keypair**: on the **Users** page, open the **Credentials** tab, click **Edit** next to the keypair and choose the policy in **Resource Policy**. In the WebUI, only the policy of the user's [main access key](admin_users.md#create-and-update-users) counts.
- **User**: choose the policy when you [edit the user](admin_users.md#create-and-update-users).
- **Project**: choose the policy when you [edit the project](admin_projects.md#manage-projects). The personal project of a user is named after the user. To see it in the list, remove the **Type** filter.

<a id="edit-a-resource-policy"></a>

## Edit a policy

1. Click **Edit** next to the policy name.
2. Change the limits.
3. Click **Save**.

The change applies to every keypair, user or project that has the policy. **Max Folder Size** is an exception: it is used only when the first folder of a user or project is created on a storage host. After that, [set a quota](admin_storage.md#set-user-quota). To change the limits of only some of them, create another policy and assign it to them. A shorter **Session Lifetime (s)** or **Idle timeout (s)** also applies to running sessions and can end them.

<a id="delete-a-resource-policy"></a>

## Delete a policy

A policy that is still assigned cannot be deleted. The message is then `Foreign key constraint violated.` Inactive keypairs, inactive users and the personal projects of users count too, so assign another policy to them first. To find the keypairs, filter the **Credentials** tab by **Resource Policy**.

:::danger
A deleted policy cannot be restored.
:::

1. Click **Delete** next to the policy name.
2. Type the policy name.
3. Click **Delete**.

<a id="export-resource-policies"></a>

## Export the list

To save the list as a CSV file, click the **Export CSV** button next to the page numbers below the table and choose the columns. The file holds the policies that match the current filter, up to 1,000 rows.

<a id="keypair-resource-policy"></a>

## Keypair resource policy settings

![=640px](images/update_resource_policy.webp)

To enter a limit, clear its **Unlimited** checkbox. **Cluster Size** always needs a number. A new policy starts with no limits, a cluster size of 1 and no storage host, so choose the **Allowed hosts** as well.

In **Session Lifetime (s)**, **Concurrent Sessions**, **Idle timeout (s)**, **Max Concurrent SFTP Sessions** and **Max Pending Session Count**, 0 also means no limit. You cannot block sessions with 0. For a resource such as CPU, 0 means that it cannot be used.

| Setting | What it does |
|---|---|
| **Default For Unspecified** | What applies to a resource left at **Unlimited** in this policy. With `UNLIMITED` it can be used without a limit. With `LIMITED` it cannot be used at all. `UNLIMITED` suits most cases. |
| **Resource Policy** | How much of each resource, such as CPU, memory and accelerators, can be in use at the same time. Everything the user runs counts together, against the policy of the user's main access key. Memory can be at most 300 PiB. |
| **Cluster Size** | The largest number of containers in one session. |
| **Session Lifetime (s)** | How long a session can exist, in seconds. After that it is terminated, even if it is busy. |
| **Max Pending Session Count** | How many sessions can wait in the **PENDING** status at the same time. |
| **Concurrent Sessions** | How many sessions the user can run at the same time, with all keypairs together. A session above the limit waits in the **PENDING** status. |
| **Idle timeout (s)** | A session ends when nothing has been connected to its apps for this many seconds, even if a program is running. Batch sessions are not checked. See [idle checks](session_idle_checks.md#idleness-checks). |
| **Max Concurrent SFTP Sessions** | How many SFTP sessions the user can have at the same time, with all keypairs together. |
| **Allowed hosts** | The storage hosts that the user can use. In the table, this is the column **Storage Nodes**. |

Servers with fractional GPUs count them in fGPU. There, the limit on whole GPUs has no effect, so set the one for fGPU. The resources of an [agent](admin_resources.md#manage-agent-nodes) show which kind it has.

A host that you add to **Allowed hosts** comes with every folder permission. To allow less, change the [user folder permissions](admin_storage.md#user-folder-permission) of the host. Removing a host here does not block it for users whose domain or project also allows it. To remove it for them too, change the [project folder permissions](admin_storage.md#project-folder-permission).

The table also has the column **Max Pending Session Resource Slots**, the resources that waiting sessions can hold. You cannot change this value in the WebUI.

<a id="user-resource-policy"></a>

## User resource policy settings

![=520px](images/create_user_resource_policy.webp)

| Setting | What it does |
|---|---|
| **Max Folder Count** | How many folders the user can create by importing a GitHub or GitLab repository, or through the API by cloning a folder or creating one without naming a project. 0 means no limit. Folders that the user created for themselves before server version 26.10 count too. Folders created in **My Project** on the **Data** page are limited by the [project resource policy](#project-resource-policy) of the user's personal project. That limit counts all folders in **My Project**. |
| **Max Folder Size** | How much storage the folders created without naming a project can take together, in GB (10⁹ bytes). 0 means no limit. It is used when the first such folder is created on a storage host. After that, [set a quota](admin_storage.md#set-user-quota). |
| **Max Concurrent Logins** | How many login sessions the user can have at the same time. With 0, the user cannot log in. |
| **Max Session Count Per Model Session** | How many sessions (replicas) one model service of the user can have, when it is created in the earlier way, through the model service API. A high value can overload the scheduler. |
| **Max Customized Image Count** | How many [customized images](my_environments.md#my-environments) the user can create. |

The first three have an **Unlimited** checkbox. The last two always need a number.

<a id="project-resource-policy"></a>

## Project resource policy settings

![=520px](images/create_project_resource_policy.webp)

The limits count for the project as a whole, not for each member. The policy of a user's personal project limits the folders that the user creates in **My Project**. All limits have an **Unlimited** checkbox.

| Setting | What it does |
|---|---|
| **Max Folder Count** | How many folders the project can have. 0 means no limit. |
| **Max Folder Size** | How much storage all folders of the project can take together, in GB (10⁹ bytes). 0 means no limit. It is used when the project's first folder is created on a storage host. After that, [set a quota](admin_storage.md#set-project-quota). |
| **Max Network Count** | How many networks the project can have. With 0, no network can be created. |
