---
navTitle: Admin Features
---

<a id="admin-features"></a>
<a id="admin-menus"></a>

# Admin features

The admin console is where superadmins manage the users, workloads, and servers of the cluster. It opens right after a superadmin logs in. The work of users runs in sessions, and the servers that run the sessions are called agents.

To go to the pages every user has, open the user menu at the top right and click **Switch to User Console**. To come back, click **Switch to Admin Console** in the same menu.

![](../images/admin_user_page.webp)

Project admins do not use this console. They manage their project under [**Project Settings**](#project-admin-features) in the user console.

<a id="admin-console-menu"></a>

## Menu of the admin console

| Menu | Use it to |
|---|---|
| **Dashboard** | [See the state of the whole cluster](#admin-dashboard) |

**Operations**

| Menu | Use it to |
|---|---|
| **Users** | [Create, edit, and delete users](#create-and-update-users), and manage [their keypairs, the keys for the API](#manage-users-keypairs) |
| **Projects** | [Create projects, limit the resources they use at the same time, and choose project admins](#manage-projects) |
| **Data** | See the [storage folders](#vfolders) of all users |
| **Sessions** | [Find and end any user's session](#admin-sessions), and [set the order of waiting sessions](#unified-view-for-pending-sessions) |
| **Deployments** | Manage [deployments](#admin-deployments-page), the [model store](#admin-model-store-management), [deployment presets](#deployment-presets), [runtime parameters](#runtime-variant-presets), and [Prometheus presets](#prometheus-query-presets) |
| **Environments** | Manage [images, resource presets, and registries](#manage-images) |
| **Reservoir** | Bring models from Hugging Face into model folders. Shown when **Enable Reservoir** is on in the [system settings](#system-settings) |
| **Scheduler** | [Share resources fairly between users](#fair-share-scheduler) |
| **Resource Policies** | [Limit the resources and sessions of a keypair, and the folders of a user or project](#manage-resource-policy) |

**Playground**

| Menu | Use it to |
|---|---|
| **Chat** | [Try a deployed model in a chat](#chat-page) |

**Infrastructure**

| Menu | Use it to |
|---|---|
| **Resources** | Check [servers and resource groups](#manage-agent-nodes), and [storage hosts](#storages) |
| **Maintenance** | [Correct the usage numbers, rescan images, and clean up old data](#server-management) |
| **Diagnostics** | [Check the settings of the cluster for problems](#diagnostics) |

**System**

| Menu | Use it to |
|---|---|
| **RBAC Management** | [Define roles and give them to users](#rbac-management) |
| **Branding** | [Change colors, logos, and the font](#branding) |
| **Information** | [See versions and the license](#detailed-information) |
| **System Settings** | [Change settings for the users of your domain, and settings of the server](#system-settings) |

Your organization can hide menus, or add its own through plugins.

<a id="admin-dashboard"></a>

## Dashboard

**Dashboard** shows the whole cluster: running and waiting sessions, deployments, agents, failures, and the audit log. You arrange cards, set their time range, and refresh them as on the [user dashboard](#dashboard). Some cards are not shown at first. To add them, click **Edit** and select them in the list of cards.

![](../images/admin_dashboard.webp)

**GPU Utilization by Node** draws one line per node with the real GPU usage in percent. It works for CUDA GPUs and reads its data from a [Prometheus preset](#prometheus-query-presets). If there is no such preset, the card shows **Create Preset**. Click it to open the dialog with a working query already filled in. If there is a preset but no graph, Prometheus has no data for that period.

![=775px](../images/admin_dashboard_gpu_utilization_card.webp)
