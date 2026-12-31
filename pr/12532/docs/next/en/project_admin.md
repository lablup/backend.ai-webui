---
navTitle: Project Admin Features
---

<a id="project-admin-features"></a>

# Project admin features

As a project admin, you can see the users of your project and manage its sessions and deployments. A superadmin [gives you this permission](admin_projects.md#set-project-admin) for each project.

<a id="identifying-project-admin-projects"></a>
<a id="the-project-admin-sidebar"></a>

## Open the settings of your project

1. In the top bar, open the project list. A shield marks the projects you are an admin of. **My Project** has one for every user. If no other project has a shield, ask a superadmin for the permission.
2. Select one of these projects.
3. In the sidebar, click **Project Settings**. The sidebar now shows the menus for this project.

![=262px](images/header_project_selector_with_admin_badge.webp)

| Menu | Use it to |
|---|---|
| **Dashboard** | See the state of the project |
| **Users** | See who belongs to the project |
| **Sessions** | Find and end sessions of the project |
| **Deployments** | Find, edit, and delete deployments of the project |
| **Chat** | [Chat](chat.md#chat-page) with a running deployment of the project |

![=240px](images/project_admin_sidebar.webp)

These pages show only the selected project. If you switch to a project you are not an admin of, **Project Settings** disappears from the sidebar.

<a id="project-admin-dashboard"></a>

## Dashboard

**Dashboard** shows the sessions, deployments, folders, and users of the project. Arrange the cards and refresh them as on the [user dashboard](dashboard.md#dashboard).

![](images/project_admin_dashboard.webp)

<a id="users"></a>

## Users

**Users** lists everyone in the project. Switch between **Active** and **Inactive**, or filter by email, ID, user name, role, or creation date.

You can only look at this list. To add, change, or remove a user, ask a superadmin.

![](images/project_admin_users_page.webp)

<a id="data"></a>

## Storage folders

The folders of the project are not in this menu. Open **Data** in the normal sidebar while the project is selected. See [storage folders](vfolder.md#vfolders).

<a id="sessions"></a>

## Sessions

**Sessions** lists the sessions of everyone in the project. Switch between **Running** and **Finished**, or filter by ID, session name, or owner.

![](images/project_admin_sessions_page.webp)

The session name does not open the details here. If you need the logs or details, ask the owner of the session or a superadmin.

<a id="project-admin-terminate-sessions"></a>

### Terminate sessions

:::danger
Terminating a session cannot be undone. Files outside mounted folders are lost, so tell the owner first.
:::

1. In the list, check the name and owner of the sessions you want to end. For several sessions, the dialog shows only their number.
2. For one session, click **Terminate Session** (power icon) next to its name. For several, select them with the checkboxes and click the same icon above the list.
3. Click **Terminate**.

Click the normal **Terminate** first and wait, because removing the containers can take a while. If the status still does not change for an unusually long time, give a superadmin the name of the session and ask them to end it. You cannot do this yourself, because a session in **TERMINATING** can no longer be selected on this page. Do not start with **Force Terminate** in the dialog: containers can stay on the server, and a superadmin has to clean them up.

<a id="deployments"></a>

## Deployments

**Deployments** lists the deployments of the project, with the owner of each.

- **Serving**, **Paused**, and **Terminated** switch between the lists. A deployment is paused when its number of replicas is set to 0.
- The filter searches by name, endpoint URL, and whether the deployment is public.
- To see the details of a deployment, click its name. To see the settings it runs with, click the number in the **Revision** column.
- To change a deployment, click **Edit Deployment** (pencil icon). [Deployments](deployment.md#model-serving) explains the settings.

<a id="project-admin-delete-a-deployment"></a>

### Delete a deployment

:::danger
A deleted deployment cannot be restored, and its endpoint stops answering. Tell the owner first.
:::

1. Click **Delete Deployment** (trash icon) next to its name.
2. Type the name of the deployment and click **Delete**.

<a id="project-admin-labels"></a>

## Labels

If your server supports labels, you can give sessions and deployments labels, each a key and a value, and filter the lists by label.

- To label one item, click **Edit labels** in its row.
- To label several sessions, select them with the checkboxes and click **Add labels**.
- To filter by a label, click it in the **Labels** column.
