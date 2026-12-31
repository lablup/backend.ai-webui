---
navTitle: Users
---

# Users

Superadmins manage user accounts here. In the admin console, open **Operations** > **Users**.

The **Users** tab lists the users of the domain you are signed in to, and the [**Credentials**](admin_credentials.md#manage-users-keypairs) tab lists their keypairs. New users are created in the same domain.

![](images/admin_user_page.webp)

<a id="find-and-export-users"></a>

## Find and export users

- **Active** and **Inactive** switch between the two lists. **Inactive** holds every account that is not active, including those waiting in **Before Verification**.
- The filter beside them searches by email, name, project, role, creation date, and other properties. Several conditions can be combined.
- To see one user's domain, projects, and settings, click the info icon next to the email address.
- To save the list as a file, click **Export CSV** under the table. Some filters do not apply to the file; a message tells you when it may hold more rows than the table. From the **Inactive** list, the file holds only accounts with the status **Inactive**; those in **Before Verification** or recorded as deleted are missing.

A column with several values, such as **Allowed Client IPs**, shows the first one and a `+N` tag. Hover over the tag to see them all.

![=520px](images/user_detail_dialog.webp)

<a id="create-and-update-users"></a>

## Create a user

1. Click **Create User**.
2. Fill in the [fields](#user-fields). **Email**, **User Name**, **Password**, **Confirm Password**, and **Resource Policy** are required.
3. Click **Create**. **Keypair for new users** opens with the access key and the secret key of the new account.
4. Give the user the email address and the password. The keys are for the command line and the API; if the user needs them, click **Download** and pass the file on in a safe way.

![=1460px](images/create_user_dialog.webp)

An email address or a user name that is already taken is refused.

If you close the dialog without saving the keys, look them up later in [the details of the keypair](admin_credentials.md#manage-users-keypairs).

<a id="edit-a-user"></a>

## Edit a user

1. Click **Edit** (pencil icon) next to the user's email address.
2. Change the [fields](#user-fields). The email address cannot be changed. If the status is **Before Verification**, also choose another status, or the change is refused.
3. Click **Save**.

![=520px](images/user_update_dialog.webp)

To set a new password, fill in both **New Password** and **New password (again)**. Leave them empty to keep the current one.

<a id="user-fields"></a>

## User fields

| Field | What it does | Values and limits |
|---|---|---|
| **Email** | The address the user logs in with | Fixed after creation |
| **User Name** | Identifies the user | Unique, up to 64 characters |
| **Full Name** | The name shown for the user | Up to 64 characters |
| **Password** | The password for logging in | At least 8 characters, with a letter, a number, and a special character |
| **Password change required** | Shows the user a banner that asks for a new password. It does not block their work | Useful with a temporary password |
| **Description** | A note about the user | Up to 500 characters |
| **User Status** | Whether the user can log in | See [User status](#user-status) |
| **Role** | `superadmin` can use the whole admin console | `user` or `superadmin` |
| **Enable sudo session** | Lets the user run commands with `sudo` in their sessions | Allow it only for users who need root privileges |
| **2FA Enabled** | Whether the login also asks for a one-time code | Shown only if the server supports it. You can only turn it off for other users. They turn it on themselves |
| **Resource Policy** | The [user resource policy](admin_resource_policies.md#user-resource-policy) that limits the account | One policy |
| **Projects** | The projects the user belongs to | The user's personal project cannot be removed. A new user always joins the Model Store project |
| **Allowed client IPs** | The addresses the user can connect from | IP addresses or CIDR ranges such as `10.20.30.0/24`. Press `Enter` after each one. Empty allows every address |
| **Container UID** | The user ID of processes in the user's containers | A positive number. Set it when files on a storage must belong to a certain ID |
| **Container GID** | The main group ID of those processes | A positive number |
| **Supplementary GID** | More group IDs for those processes | Separate them with commas or spaces |
| **Main Access Key** | The keypair the WebUI uses for this user | Only when editing |

<a id="user-status"></a>

### User status

| Status | Effect |
|---|---|
| **Active** | The user can log in and use Backend.AI |
| **Inactive** | The user cannot log in, and the server refuses their API requests |
| **Inactive (include keypair)** | The same effect as **Inactive**; despite the name, the keypairs do not change. The server records the account as deleted and refuses edits until it is active again. **Inactive** is usually the better choice |
| **Before Verification** | The account waits for a confirmation by email or by an administrator. The user cannot log in. To approve it, click [**Activate**](#inactivate-user-account). You can choose this status only when you create an account |

Changing the status does not change the user's keypairs. When you deactivate an account, its keypairs stay active on the **Credentials** tab, but they do not work until the account is active again. An account that was created with another status than **Active**, for example by signing up, has an inactive keypair. So does an account whose owner used **Leave Service**. Activating the account is not enough: the user can log in only after you also [activate the keypair](admin_credentials.md#bulk-activate-deactivate-credentials).

<a id="bulk-create-users"></a>

## Create several users at once

Use this when the accounts can have numbered names, for example for a class.

1. Click the more button (`...`) next to **Create User** and select **Bulk Create Users**.
2. Enter **Email prefix (before @)** and **Email suffix (after @)**, each up to 30 characters. Type the suffix without `@`.
3. Enter **Number of users**, from 1 to 100. The addresses that will be created appear under the field.
4. Enter one **Password** for all accounts. **Password change required** is on by default.
5. Set the other [fields](#user-fields) and click **Create**.
6. In **Keypair for new users**, click **Download**. Give the users their email address and password. The file holds the secret keys of all accounts, so do not pass it on as it is: give keys only to users who need them, and only their own.

![](images/bulk_create_user_dialog.webp)

The numbers get as many digits as the last one needs. For example, the prefix `student`, the suffix `example.com`, and 10 users give these accounts:

| User name | Email |
|---|---|
| `student01` | `student01@example.com` |
| `student02` | `student02@example.com` |
| ... | ... |
| `student10` | `student10@example.com` |

**Full Name** and the container IDs are not in this dialog. Set them afterwards by editing a user.

If some addresses or names are already taken, the other accounts are still created. A list shows which ones failed and why.

<a id="bulk-create-users-from-csv"></a>

## Create users from a CSV file

1. Click the more button (`...`) next to **Create User** and select **Bulk Create Users from CSV**.
2. Click **Download CSV Template** and fill in one row per user. Delete the sample row, or it becomes an account.
3. Drop the file on the upload area.
4. Under **Defaults**, set the values for cells that are empty in the file.
5. Check the preview. A cell with an error turns red; hover over its icon to read the reason. To list only these rows, turn on **Only show errors**.
6. Correct errors in the file and upload it again. A missing password can also come from **Defaults**; the preview updates at once.
7. When no row has an error, click **Create N user(s)**.
8. In **Keypair for new users**, click **Download**. Give the users their email address and password. This file also holds the secret keys of all accounts: give keys only to users who need them, and only their own.

![](images/bulk_create_user_csv_modal.webp)

The file must be in UTF-8 with a header row. Upper and lower case in the header do not matter.

| Column | Value | If empty or missing |
|---|---|---|
| `email` | Login address | Required |
| `username` | Unique user name, up to 64 characters | Required |
| `password` | Follows the password rule in [User fields](#user-fields) | **Password** under **Defaults**. Every account needs one |
| `full_name` | Name shown for the user | Left empty |
| `role` | `user`, `superadmin`, `admin`, or `monitor` | `user` |
| `status` | `active`, `inactive`, `before-verification`, or `deleted` | `active` |
| `description` | A note about the user | **Description** under **Defaults** |
| `need_password_change` | `true` or `false` | Empty cell: `false`. No such column: the value under **Defaults** |
| `resource_policy` | Name of a user resource policy | **User Resource Policy** under **Defaults**, at first `default` |
| `project` | Name of one project in your domain | **Project** under **Defaults**, which takes several projects |

The file accepts two roles that the **Create User** dialog does not offer. Use `user` or `superadmin` unless you have a special reason: `admin` is a domain admin, and a `monitor` user cannot log in to the WebUI.

You can also upload a file exported from the user list, after two changes. Export it without the project columns, because they give one row per project and the same email address is refused twice. Rename the column with the name of the resource policy to `resource_policy`, or every account gets the policy under **Defaults**. The file has no passwords, so enter one under **Defaults**.

If the server refuses some rows, the other accounts are kept. The new keypairs are shown first, then the list of failed rows with the reasons. Upload a file with only those rows to finish.

![](images/bulk_create_user_partial_failure.webp)

<a id="bulk-edit-users"></a>

## Edit several users at once

:::warning
**Projects** replaces the projects the selected users have now. They leave every project you do not select, and lose the roles they have there. Their personal project stays. Always select the Model Store project too: users cannot leave it, and without it the change is refused. If you select no project at all, their projects stay as they are.
:::

1. Select the users with the checkboxes in the list.
2. Click the edit button (pencil icon) next to the number of selected users.
3. Fill in only the fields you want to change: **Projects**, **User Status**, **Resource Policy**, **Container UID**, **Container GID**, or **Supplementary GID**.
4. Check the email addresses at the top of the dialog, then click **Save**.

![=520px](images/bulk_edit_users_modal.webp)

A field you leave empty stays as it is for every user. To clear a value, edit the user alone.

Files made before you change a UID or GID still belong to the old ID, so the user may no longer be able to change them.

A message shows how many users were updated. Error messages do not name the users that failed, so check the list afterwards.

<a id="use-as-this-user"></a>

## Use as this user

To see what a user sees, open the WebUI with their permissions. This works for active users other than yourself.

1. Open the more menu in the user's row and select **Use as this user**.
2. To show raw error details in the new tab, select **Debug mode**.
3. Click **Open in new tab**. A banner in the tab shows whose account you are using.
4. When you are done, click **Exit** in the banner. The tab closes. Your own account is still open in the first tab.

![=520px](images/admin_user_use_as_this_user.webp)

Everything you do in that tab is done as the user. The audit log also records that your account did it. Your other tabs do not change.

<a id="inactivate-user-account"></a>

## Deactivate or reactivate a user

Deactivate an account to stop its owner from logging in. Usage records, folders, and keypairs are kept. Running sessions do not stop; if they should, [terminate them](admin_sessions.md#terminate-any-session) yourself.

1. In the **Active** list, click **Deactivate** next to the user's email address.
2. Click **Deactivate** again to confirm.

![=588px](images/user_deactivate_confirmation.webp)

To reactivate the user:

1. Open the **Inactive** list.
2. Click **Activate** next to the email address and confirm. Then look for the user's keypair on the **Credentials** tab. If it is in the **Inactive** list, [activate it](admin_credentials.md#bulk-activate-deactivate-credentials) too, or the user cannot log in.

<a id="unblock-login"></a>

## Unblock a login

After repeated failed logins, an active user can be blocked for a while. To let them log in again at once:

1. Open the more menu in the user's row.
2. Select **Unblock login** and confirm.

<a id="purge-inactive-users"></a>

## Permanently delete users

:::danger
This cannot be undone. The account is deleted with its keypairs and the folders it owns, and its running sessions are ended. The records of its sessions stay, without an owner. Of the folders it owns, only those that another user has accepted can be kept; you decide about them in step 4. If the invitation is still unanswered, the folder is deleted.
:::

Which folders are deleted depends on how they were created:

- **Folders that the user owns** are deleted, except the shared folders that you keep. These are folders that the user created for themselves before version 26.10, folders created by importing a GitHub or GitLab repository, and folders created through the CLI or API without choosing a project.
- Folders created with **Create Folder** in version 26.10 or later belong to a project. They stay in that project, whichever option you choose in step 4.

If you need files from the user's folders, copy them to another place **before you deactivate the account**. You can open the folders with [Use as this user](#use-as-this-user), which works only while the account is active. If it is already inactive, activate it again first.

Folders that the user owns are deleted even while a session still uses them, also when another user runs that session. The server can refuse to delete a user who still has a deployment. By then, their sessions have been ended and the deletion of these folders has started. Step 1 prevents both.

Only accounts in the **Inactive** list can be deleted. The list also holds accounts in **Before Verification**, so check that you have not selected someone who is waiting for approval.

1. [Delete the deployments](admin_deployments.md#admin-delete-a-deployment) of the user, also the paused ones. Then [terminate the sessions](admin_sessions.md#terminate-any-session) of the user, and any other session that uses their folders. Go on only when all of them have ended.
2. Open the **Inactive** list.
3. For one user, click **Permanently Delete** (trash icon) next to the email address. For several, select them with the checkboxes and click the trash button above the table.
4. Choose what happens to the users' shared folders and deployments:
   - **Delete shared virtual folders as well?** This applies to folders that the user owns and another user has accepted. If you select it, they are deleted too. If not, they are kept and you become their owner. Even then, a folder can be deleted if you delete the users who accepted it at the same time.
   - **Delete created deployments as well?** After step 1, none are left. If a user still has one, select this. Otherwise that user is not deleted, but their sessions are ended and the folders they own are deleted all the same. The deployments do not move to your account.
5. Type the phrase shown in the dialog and click **Permanently Delete**.

![=520px](images/purge_users_modal.webp)

If some users fail, a list shows their addresses and the reasons, and the others are deleted.

After the deletion, check the folders that remain in the user's personal project. They are on the [**Data** page of the admin console](admin_storage.md#admin-storage-folders), not on the **Data** page of the user console. Delete the ones you no longer need. To keep files, open the folder there, download them, and upload them to a folder that you create yourself. If the **PROJECTS** [retention policy](admin_maintenance.md#data-retention) is turned on, the personal project is deleted later, together with these folders and their files. This includes the shared folders that you became the owner of.
