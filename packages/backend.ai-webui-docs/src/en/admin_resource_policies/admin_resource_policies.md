---
navTitle: Resource Policies
---

<a id="manage-resource-policy"></a>

# Resource Policies

A resource policy limits what a keypair, a user or a project can use. To give people different limits, create several policies and assign each one where it fits.

**Who**: superadmin. **Where**: **Resource Policies** in the **Operations** group of the admin console. **Affects**: everyone the policy is assigned to.

There are three kinds of policy, one on each tab.

| Tab | Assigned to | Limits |
|---|---|---|
| **Keypair Resource Policy** | A keypair | Resources, sessions and storage hosts |
| **User Resource Policy** | A user, whatever number of keypairs they have | Folders, logins, model service sessions and customized images |
| **Project Resource Policy** | A project | Folders and networks of the project |

![](../images/resource_policy_page.webp)

In the lists, `∞` means that there is no limit.

<a id="create-a-resource-policy"></a>

## Create a policy

1. Open the tab of the kind of policy you need.
2. Click **Create**.
3. Enter a **Name**. You cannot change it later.
4. Set the limits. They are described below for each kind: [keypair](#keypair-resource-policy), [user](#user-resource-policy) and [project](#project-resource-policy).
5. Click **Create**.

A new policy limits nobody until you assign it.

- **Keypair**: on the **Users** page, open the **Credentials** tab, click **Edit** next to the keypair and choose the policy in **Resource Policy**.
- **User**: choose the policy when you [edit the user](#create-and-update-users).
- **Project**: choose the policy when you [edit the project](#manage-projects).

<a id="edit-a-resource-policy"></a>

## Edit a policy

1. Click **Edit** next to the policy name.
2. Change the limits.
3. Click **Save**.

The change applies to every keypair, user or project that has the policy. To change the limits of only some of them, create another policy and assign it to them.

<a id="delete-a-resource-policy"></a>

## Delete a policy

A policy that is still assigned cannot be deleted. Inactive keypairs and users count too, so assign another policy to them first.

:::danger
A deleted policy cannot be restored.
:::

1. Click **Delete** next to the policy name.
2. Type the policy name.
3. Click **Delete**.

<a id="export-resource-policies"></a>

## Export the list

Below each table, next to the page numbers, there is a button that exports the list to a CSV file. The file holds the policies that match the current filter, in the current order, up to 1,000 rows. The gear button beside it chooses which columns the table shows.

<a id="keypair-resource-policy"></a>

## Keypair policy settings

![=640px](../images/update_resource_policy.webp)

Every limit except **Cluster Size** has an **Unlimited** checkbox. Clear it to enter a value. A new policy starts with everything unlimited and a cluster size of 1.

| Setting | What it does |
|---|---|
| **Default For Unspecified** | What happens when a session does not say how much CPU or memory it needs. `UNLIMITED` lets it use up to the capacity of the agent. `LIMITED` gives it nothing that was not requested. `UNLIMITED` suits most cases. |
| **Resource Policy** | The total of each resource that the keypair can use at the same time, such as CPU, memory and accelerators. Memory can be at most 300 PiB. |
| **Cluster Size** | The largest number of containers in one session. |
| **Session Lifetime (s)** | How long a session can exist, in seconds. After that it is terminated, even if it is busy. |
| **Max Pending Session Count** | How many sessions can wait in the `PENDING` status at the same time. |
| **Concurrent Sessions** | How many sessions the keypair can have at the same time. |
| **Idle timeout (s)** | How long a session can stay idle, in seconds, before it is terminated. |
| **Max Concurrent SFTP Sessions** | How many SFTP sessions the keypair can have at the same time. |
| **Allowed hosts** | The storage hosts that the keypair can use. |

Servers with fractional GPUs count them in fGPU. There, the limit on whole GPUs has no effect.

A host that you add to **Allowed hosts** comes with every folder permission. To allow less, change the [user folder permissions](#user-folder-permission) of the host. Removing a host here does not block it for users whose domain or project also allows it.

The table also has the column **Max Pending Session Resource Slots**, the resources that waiting sessions can hold. You cannot change this value in the WebUI.

<a id="user-resource-policy"></a>

## User policy settings

![=520px](../images/create_user_resource_policy.webp)

| Setting | What it does |
|---|---|
| **Max Folder Count** | How many folders the user can create. |
| **Max Folder Size** | How much storage the user's folders can take, in GB (10⁹ bytes). A [quota set for the user](#set-user-quota) on a storage host replaces this value. |
| **Max Concurrent Logins** | How many login sessions the user can have at the same time. |
| **Max Session Count Per Model Session** | How many sessions one model service of the user can have. A high value can overload the scheduler. |
| **Max Customized Image Count** | How many [customized images](#my-environments) the user can create. |

The first three have an **Unlimited** checkbox. The last two always need a number.

<a id="project-resource-policy"></a>

## Project policy settings

![=520px](../images/create_project_resource_policy.webp)

The limits count for the project as a whole, not for each member. All of them have an **Unlimited** checkbox.

| Setting | What it does |
|---|---|
| **Max Folder Count** | How many folders the project can have. |
| **Max Folder Size** | How much storage the project's folders can take, in GB (10⁹ bytes). A [quota set for the project](#set-project-quota) on a storage host replaces this value. |
| **Max Network Count** | How many networks the project can have. |
