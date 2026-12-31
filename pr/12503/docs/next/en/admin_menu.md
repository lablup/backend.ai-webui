---
navTitle: Admin Features
---

<a id="admin-features"></a>

<a id="admin-menus"></a>

# Admin Features

Superadmins land on the administration pages right after logging in, and move between them and the user pages with **Switch to Admin Console** and **Switch to User Console** in the user menu. While you are on these pages, the sidebar lists only the administration menus. User information registered in Backend.AI is listed under the **Users** menu. A super-admin can see all users' information, and create or deactivate users.

![](images/admin_user_page.webp)

<a id="admin-dashboard"></a>

## Dashboard

Superadmins can view the system-wide status at a glance from **Dashboard** in the administration sidebar and freely configure which cards to display in the edit sidebar.

Boards, card settings, and the refresh control work the same way as on the user [Dashboard](dashboard.md#dashboard).

![](images/admin_dashboard.webp)

### Admin-only dashboard card

The **GPU Utilization by Node** card displays one line per node showing the actual GPU utilization (%) over the time range set on the card. The card gets its data from a [Prometheus query preset](admin_prometheus_presets.md#prometheus-query-presets) that queries GPU utilization. If there is no such preset, click **Create Preset** on the card to open the preset creation dialog with a working query filled in. Only CUDA GPUs are currently supported.

![=775px](images/admin_dashboard_gpu_utilization_card.webp)

## RBAC management

RBAC (Role-Based Access Control) Management allows superadmins to define roles with fine-grained permissions and assign them to users. You can control which actions specific users are allowed to perform on various resources throughout the Backend.AI system.

For detailed information about managing roles, permissions, and user assignments, refer to the dedicated [RBAC Management](rbac_management.md#rbac-management) page.
