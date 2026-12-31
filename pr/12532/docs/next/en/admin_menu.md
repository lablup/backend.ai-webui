---
navTitle: Admin Features
---

<a id="admin-features"></a>
<a id="admin-menus"></a>

# Admin features

The admin console is where superadmins manage the users, workloads, and servers of the cluster. It opens right after a superadmin logs in. The work of users runs in sessions, and the servers that run the sessions are called agents.

To go to the pages every user has, open the user menu at the top right and click **Switch to User Console**. To come back, click **Switch to Admin Console** in the same menu.

![](images/admin_user_page.webp)

Project admins do not use this console. They manage their project under [**Project Settings**](project_admin.md#project-admin-features) in the user console.

<a id="admin-console-menu"></a>

## Menu of the admin console

| Menu | Use it to |
|---|---|
| **Dashboard** | [See the state of the whole cluster](#admin-dashboard) |

**Operations**

| Menu | Use it to |
|---|---|
| **Users** | [Create, edit, and delete users](admin_users.md#create-and-update-users), and manage [their keypairs, the keys for the API](admin_credentials.md#manage-users-keypairs) |
| **Projects** | [Create projects, limit the resources they use at the same time, and choose project admins](admin_projects.md#manage-projects) |
| **Data** | See the [storage folders](vfolder.md#vfolders) of all users |
| **Sessions** | [Find and end any user's session](admin_sessions.md#admin-sessions), and [set the order of waiting sessions](admin_sessions.md#unified-view-for-pending-sessions) |
| **Deployments** | Manage [deployments](admin_deployments.md#admin-deployments-page), the [model store](admin_model_store.md#admin-model-store-management), [deployment presets](admin_deployment_presets.md#deployment-presets), [runtime parameters](admin_runtime_parameters.md#runtime-variant-presets), and [Prometheus presets](admin_prometheus_presets.md#prometheus-query-presets) |
| **Environments** | Manage [images, resource presets, and registries](admin_environments.md#manage-images) |
| **Reservoir** | Bring models from Hugging Face into model folders. Shown when **Enable Reservoir** is on in the [system settings](admin_system_settings.md#system-settings) |
| **Scheduler** | [Share resources fairly between users](admin_scheduler.md#fair-share-scheduler) |
| **Resource Policies** | [Limit the resources and sessions of a keypair, and the folders of a user or project](admin_resource_policies.md#manage-resource-policy) |

**Playground**

| Menu | Use it to |
|---|---|
| **Chat** | [Try a deployed model in a chat](chat.md#chat-page) |

**Infrastructure**

| Menu | Use it to |
|---|---|
| **Resources** | Check [servers and resource groups](admin_resources.md#manage-agent-nodes), and [storage hosts](admin_storage.md#storages) |
| **Maintenance** | [Correct the usage numbers, rescan images, and clean up old data](admin_maintenance.md#server-management) |
| **Diagnostics** | [Check the settings of the cluster for problems](admin_diagnostics.md#diagnostics) |

**System**

| Menu | Use it to |
|---|---|
| **RBAC Management** | [Define roles and give them to users](rbac_management.md#rbac-management) |
| **Branding** | [Change colors, logos, and the font](admin_branding.md#branding) |
| **Information** | [See versions and the license](admin_diagnostics.md#detailed-information) |
| **System Settings** | [Change settings for the users of your domain, and settings of the server](admin_system_settings.md#system-settings) |

Your organization can hide menus, or add its own through plugins.

<a id="admin-dashboard"></a>

## Dashboard

**Dashboard** shows the whole cluster: running and waiting sessions, deployments, agents, failures, and the audit log. You arrange cards, set their time range, and refresh them as on the [user dashboard](dashboard.md#dashboard). Some cards are not shown at first. To add them, click **Edit** and select them in the list of cards.

![](images/admin_dashboard.webp)

**GPU Utilization by Node** draws one line per node with the real GPU usage in percent. It works for CUDA GPUs and reads its data from a [Prometheus preset](admin_prometheus_presets.md#prometheus-query-presets). If there is no such preset, the card shows **Create Preset**. Click it to open the dialog with a working query already filled in. If there is a preset but no graph, Prometheus has no data for that period.

![=775px](images/admin_dashboard_gpu_utilization_card.webp)
