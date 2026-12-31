---
navTitle: Admin Features
---

<a id="admin-menus"></a>

# Admin Features

Superadmins land on the administration pages right after logging in, and move between them and the user pages with **Switch to Admin Console** and **Switch to User Console** in the user menu. While you are on these pages, the sidebar lists only the administration menus. User information registered in Backend.AI is listed under the **Users** menu. A super-admin can see the information of all users in the current domain, and create or deactivate users.

![](../images/admin_user_page.webp)



<a id="admin-dashboard"></a>

## Dashboard

Superadmins can view the system-wide status at a glance from **Dashboard** in the administration sidebar and freely configure which cards to display in the edit sidebar.

Boards, card settings, and the refresh control work the same way as on the user [Dashboard](#dashboard).

![](../images/admin_dashboard.webp)

<a id="create-and-update-users"></a>

## Browse and manage users

A user can be created by clicking the `+Create User` button. Note that the password
must be longer or equal to 8 characters and at least 1 alphabet/special
character/number should be included. The maximum length allowed for User Name and Full Name is 64 characters.

If a user with the same email or username already exists, it is not possible to
create a user account. Please try other email and username.

![](../images/create_user_dialog.webp)


Check if the user is created.

![](../images/check_if_user_created.webp)
<!-- TODO: Re-capture check_if_user_created.webp framed to the card (currently has no padding). -->

Click the info icon in the user's **Email** column row for more detailed user
information. You can also check the domain and project information where the
user belongs.

![=520px](../images/user_detail_dialog.webp)

Click the **Edit** (pencil) icon in the user's **Email** column row to change the settings of a user who
already exists. User's name, password, activation state, etc. can be changed. User ID (email) cannot be changed.
Click **Save** to apply your changes.

![=520px](../images/user_update_dialog.webp)


The user create/edit dialog contains the following fields:

- **Email**: The user's email address, used as the login ID. Cannot be changed after creation.
- **User Name**: A unique identifier for the user (up to 64 characters).
- **Full Name**: The user's display name (up to 64 characters).
- **Password**: Must be at least 8 characters and include at least 1 alphabet, 1 special character, and 1 number.
- **Password change required**: When enabled, the user sees a banner at the top of
  the page that asks them to change their password. This is useful when you create
  the user with a temporary password.
- **Description**: An optional description for the user (up to 500 characters).
- **User Status**: The user's status: **Active**, **Inactive**, **Inactive (include keypair)**,
  or **Before Verification**. Inactive users cannot log
  in. Before Verification is a status that indicates a user needs an additional
  step to activate the account such as email verification or an approval from an
  admin. Note that the inactive users are listed in the Inactive tab separately.
  Choose Before Verification only when you create an account. When you edit an account that has this
  status, set it to Active or Inactive in the same step.

  ![](../images/active_user_selection.webp)

- **Role**: The user's role, `user` or `superadmin`. Available options depend on the current user's permissions.
- **Enable sudo session**: Allow the user to use sudo in the compute session.
  This is useful when the user needs to install packages or run commands that
  require root privileges. However, it is not recommended to enable this option
  for all users, as it may cause security issues.
- **2FA Enabled**: A flag indicating whether the user uses two-factor authentication.
  When using two-factor authentication, users are additionally required to enter an
  OTP code when logging in. Administrators can only disable two-factor authentication
  for other users.
- **Resource Policy**: Select the user resource policy
  to which the user belongs. For more information about user resource policies, please
  refer to the [user resource policy](#user-resource-policy) section.
- **Projects**: Select one or more projects for the user to belong to.
- **Allowed Client IPs**: Restrict which IP addresses can access the system using this user account. Enter IP addresses or CIDR notation (e.g., `10.20.30.40`, `10.20.30.0/24`). If left empty, access from any IP is allowed.
- **Container UID**: The numeric User ID assigned to processes inside the container. This is useful when the container needs to match a specific UID for file permission purposes.
- **Container GID**: The default numeric Group ID assigned to processes inside the container.
- **Supplementary GID**: Additional numeric Group IDs assigned to container processes. Enter multiple GIDs separated by commas.
- **Main Access Key**: (Edit only) Select the main access key used for API authentication among the user's keypairs.

In the Users list, columns that hold several values — **Allowed Client IPs** and **Supplementary GID** —
show the first value inline and collapse the rest behind a `+N` tag. Hover over the tag to see the
complete list without widening the column.

<a id="use-as-this-user"></a>

### Use as this user

A superadmin can work in the WebUI with another user's permissions. Open the more actions
menu in that user's row, select **Use as this user**, and confirm with **Open in new tab**. Check
**Debug mode** in the confirmation dialog to show debugging information, such as raw error details,
in that tab.

![=520px](../images/admin_user_use_as_this_user.webp)

The new tab runs as that user; click **Exit** in its banner to close the tab. Your other tabs keep your admin view, and the audit log records that your admin
account performed the actions.

<a id="bulk-create-users"></a>

### Bulk create users

When you need to create multiple user accounts at once, you can use the Bulk Create
Users feature. An ellipsis (`...`) dropdown button appears
next to the **Create User** button on the Users page. Click this dropdown button and
select **Bulk Create Users** to open the bulk creation dialog.

![](../images/bulk_create_user_csv_dropdown.webp)

The bulk creation dialog contains the following fields. An info banner at the top of the
dialog explains that emails and usernames will be auto-generated by appending zero-padded
sequential numbers to the prefix.

- **Email prefix (before @)**: The prefix portion of the auto-generated email addresses.
  Must contain only letters, numbers, dots, hyphens, or underscores (max 30 characters).
- **Email suffix (after @)**: The domain portion of the auto-generated email addresses.
  Enter it without the `@` (max 30 characters).
- **Number of users**: The number of user accounts to create (1 to 100). A live email
  preview is displayed below this field, showing the email addresses that will be generated.
  For 4 or fewer users, all emails are shown. For more than 4, the first two, an ellipsis,
  and the last email are displayed (e.g., `student01@example.com, student02@example.com ...
  student10@example.com`).
- **Password**: A shared initial password for all created users. The same password rules
  apply as for single user creation (at least 8 characters with at least 1 alphabet,
  special character, and number).
- **Password change required**: Defaults to ON for bulk-created users. When enabled,
  each user will be prompted to change their password on first login.
- All other fields (**Status**, **Role**, **Enable sudo session**, **Resource Policy**, **Projects**, **Allowed Client IPs**, etc.) work the same as in single user creation. See the [Browse and manage users](#create-and-update-users) section.

![](../images/bulk_create_user_dialog.webp)

Usernames and email addresses are auto-generated based on the prefix and suffix you
provide. For example, if you set the email prefix to `student` and the email suffix to
`example.com`, and the number of users to 10, the following accounts will be created:

| Username | Email |
|----------|-------|
| `student01` | `student01@example.com` |
| `student02` | `student02@example.com` |
| ... | ... |
| `student10` | `student10@example.com` |

:::note
Sequential numbers are zero-padded based on the total number of users. For example,
3 users produce `student1` to `student3`, 10 users produce `student01` to
`student10`, and 100 users produce `student001` to `student100`.
:::

:::warning
If some of the generated usernames or email addresses already exist, the operation
will partially succeed. A message reports how many users were created and how many
failed, and a failure list shows each user that could not be created along with the
reason.
:::

<a id="bulk-create-users-from-csv"></a>

### Bulk create users from CSV

Instead of bulk-creating users directly, you can also create users by uploading a CSV file. Click the ellipsis (`...`) dropdown next to the **Create User** button and select **Bulk Create Users from CSV** to open the CSV upload dialog.

![](../images/bulk_create_user_csv_dropdown.webp)

#### Preparing the CSV file

The CSV file must use UTF-8 encoding. The first row must be a header row. Header names are matched case-insensitively. To start from a template, click **Download CSV Template** inside the dialog. The template contains one sample user. Delete that row before you upload the file; otherwise that user is created too.

**Required columns:**

- **email**: The user's email address, used as the login ID.
- **username**: A unique username for the user.

A file that is missing one of these two columns is rejected, and the dialog explains which column is missing.

**Optional columns:**

- **password**: The initial password. The same password rules apply as for single user creation (at least 8 characters with at least 1 alphabet, special character, and number). A password is still required for every account, but it does not have to come from the file — see the note below.
- **full_name**: The user's display name.
- **role**: The user's role (`user`, `admin`, or `superadmin`). Defaults to `user` if omitted.
- **status**: The user's initial status (`active`, `inactive`, `before-verification`, or `deleted`). Defaults to `active` if omitted.
- **description**: An optional description for the user.
- **need_password_change**: Whether the user must change their password on first login (`true` or `false`). If the file has no such column, the **Password change required** value of the **Defaults** panel applies, which is off by default. An empty cell means `false`.
- **resource_policy**: The name of the resource policy to assign.
- **project**: The name of the project to add the user to.

#### Uploading and reviewing

The left side of the dialog holds a **Defaults** panel. Any value you set there fills in the matching
field for every row that leaves it blank, so you do not have to repeat it in each CSV cell. The panel
covers **Project**, **Resource Policy**, **Password**, **Password change required**, and
**Description**. Fields you leave alone read `No default`, except **Resource Policy**, which starts as `default`.

After selecting your CSV file, the dialog shows a preview table listing all rows with the following indicators:

- Rows with valid data are shown normally.
- Rows with formatting or validation errors are highlighted with inline error messages so you can correct the source file before retrying.
- A summary at the top of the preview shows the total number of valid and invalid rows.

![](../images/bulk_create_user_csv_modal.webp)

:::note
A CSV without a `password` column — for example a file exported from the Users list — loads
normally. The rows simply show a per-row `Password is required.` error, and the create button stays
disabled while any row carries one. Enter a password in the **Defaults** panel and the preview updates
live: the errors clear and the button enables, with no need to re-upload the file.

Before you load a file exported from the Users list, rename its resource policy column to
`resource_policy`. Otherwise the value in the **Defaults** panel is used. Export the list without the project
columns, because a user in several projects otherwise appears in several rows, which are refused. Then select the
project in the **Defaults** panel, or the new users belong to no project.
:::

#### Creating the users

Once you have reviewed the preview and confirmed that all rows are valid, click **Create N user(s)** to submit. If some rows fail on the server side (for example, because an email or username already exists), the dialog remains open and lists the per-row errors so you can identify and resolve the conflicts.

When only some of the rows succeed, a message reports `N user(s) created. M user(s) failed.`, and a failure list opens on top of the dialog showing every user that could not be created — the email, the username, and the error returned for each. If some accounts were created, the generated keypair list appears first and the failure list follows once you close it. The accounts that were created are kept, so you only need to correct the rows that were reported.

![](../images/bulk_create_user_partial_failure.webp)

:::warning
If some rows fail, only the successful rows result in new accounts. Failed rows are reported individually. Correct the source CSV and re-upload to create the remaining accounts.
:::

<a id="bulk-edit-users"></a>

### Bulk edit users

When several accounts need the same change — moving them to another project, switching their
resource policy, or setting the container UID/GID — you can edit them in one pass instead of opening each
user in turn.

1. Select the users you want to change with the row checkboxes in the Users list.
2. A selection count appears in the toolbar. Click the edit (pencil) button next to it.
3. The **Bulk Edit Users** dialog opens.

![=520px](../images/bulk_edit_users_modal.webp)

An alert at the top of the dialog lists every user the change will be applied to, by email address, so
you can confirm the selection before committing. The alert also warns that setting a UID or GID may
restrict the use of folder mounts that were created earlier.

The dialog exposes the following fields. A field you leave untouched is not changed on any of the
selected users:

- **Projects**: Replaces the project list of every selected user. A user is removed from each project you do not select here,
  except the personal project. If the domain has a Model Store project, select it too. Users cannot leave it, and
  the change is refused without it.
- **User Status**: Set the accounts to Active, Inactive, or Inactive (include keypair). Before Verification is
  also in the list, but an existing account cannot be changed to it.
- **Resource Policy**: Apply a user resource policy to every selected account.
- **Container UID**, **Container GID**, **Supplementary GID**: Set the numeric IDs assigned to processes inside the container.

When the operation finishes, a message reports how many of the selected users were updated. If some accounts could not be changed, one message shows the errors together, without the account names.

<a id="inactivate-user-account"></a>

## Inactivate user account

To track usage statistics per user, retain metrics, and prevent accidental
account loss, the recommended way to stop a user from logging in is to
**deactivate** the account rather than delete it. Deactivation keeps the user's
records intact while blocking sign-in. To deactivate a user, click the deactivate icon in the user's **Email** column row. A confirmation popover appears; click the **Deactivate** button to deactivate the user.

![=588px](../images/user_deactivate_confirmation.webp)
<!-- TODO: Re-capture user_deactivate_confirmation.webp in this locale's UI language, reflecting the new flow: the deactivate icon in the user's Email column row and the confirmation popover. -->

To reactivate a user, go to the **Inactive** tab on the Users page and click the reactivate (restore) icon in the user's **Email** column row. A confirmation popover appears; click the **Activate** button to reactivate the user.

![=562px](../images/user_inactivate_confirmation.webp)
<!-- TODO: Re-capture user_inactivate_confirmation.webp in this locale's UI language, reflecting the new flow: the reactivate (restore) icon in the Email column row on the Inactive tab and the activate popover. -->

:::note
Please note that deactivating or reactivating the user does not change the user's credentials, since the user
account can have multiple keypairs, which brings it hard to decide which credential
should be reactivated.
:::

An account that was created with another status than **Active**, for example by
signing up, has an inactive keypair. So has an account whose owner used **Leave
Service**. After you activate the account, open the **Credentials** tab, click
**Inactive**, and click **Activate** in the row of the keypair. Until then the
user cannot log in.

Repeated failed sign-in attempts can block a user from signing in even though
the account is still active. To let the user sign in again, select **Unblock
login** from the more (`...`) menu in the user's row and confirm.

While day-to-day account management relies on deactivation, superadmins can
permanently remove accounts that are already inactive, using the Purge feature
described below.

<a id="purge-inactive-users"></a>

### Purge inactive users

Superadmins can permanently delete (purge) user accounts that are not active.
Purging is available **only** for users in the **Inactive** tab —
active users must be deactivated first. The tab lists every user who is not
active, including users in **Before Verification**, so check the status of each
user before you purge. Unlike deactivation, purging is
irreversible and also removes the user's associated data.

In the Users page, switch to the **Inactive** tab. You can purge users in two ways:

- **Per-user purge**: Click the trash-bin (permanently delete) icon in a single inactive user's **Email** column row.
- **Bulk purge**: Select one or more inactive users with the row checkboxes, then
  click the **Permanently Delete Users** button (the trash-bin button that
  appears next to the selection count).

![](../images/user_purge_inactive_tab.webp)

Either action opens the **Permanently Delete Users** confirmation modal. Because
this operation cannot be undone, you must type the confirmation phrase shown in
the modal before the delete button becomes enabled. The modal also offers two
options:

- **Delete shared virtual folders as well?**: Applies to folders that the purged users
  own and that another user has accepted. When checked, these folders are deleted as
  well. When unchecked, they are not deleted and you become their owner. Even then, a
  folder can be deleted if the users who accepted it are purged at the same time.
- **Delete created deployments as well?**: When checked, deployments created by
  the purged users are deleted as well. When unchecked, a user who still has a
  deployment is not purged. Before you purge a user, delete the user's deployments
  and wait until their sessions have ended.

![=520px](../images/purge_users_modal.webp)

Which folders are deleted depends on how they were created:

- **Folders that the user owns** are deleted, except the shared folders that you keep.
  These are folders that the user created for themselves before version 26.10, folders
  created by importing a GitHub or GitLab repository, and folders created through the
  CLI or API without choosing a project.
- Folders created with **Create Folder** in version 26.10 or later belong to a project.
  They stay in that project, whichever option you choose.

After the purge, open the **Data** page of the admin console and check the folders that
remain. Move the ones you no longer need to the trash, then delete them on the **Trash**
tab. If the **PROJECTS** [retention policy](#data-retention) is turned on, the personal
project of the purged user is deleted later, together with the folders left in it and
their files. This includes the shared folders that you became the owner of.

If some of the selected users cannot be permanently deleted, a failure dialog lists each affected
user's email together with the error message, while the remaining users are purged normally.

:::danger
Purging a user is **irreversible**. The user's keypairs and the folders that the user owns
are deleted. Of these folders, only the ones that another user has accepted can be kept, by leaving
**Delete shared virtual folders as well?** unchecked. If the invitation is still unanswered, the folder is
deleted. The records of the user's sessions stay, without an owner. Make sure you have selected the correct
users before confirming.
:::


<a id="manage-users-keypairs"></a>

## Manage user's keypairs

Each user account usually have one or more keypairs. A keypair is used for API
authentication to the Backend.AI server, after user logs in. Login requires
authentication via user email and password, but every request the user sends to
the server is authenticated based on the keypair.

A user can have multiple keypairs, but to reduce the user's burden of managing
keypairs, we are currently using only one of the user's keypairs to send requests.
Also, when you create a new user, a keypair is automatically created, so you do
not need to create and assign a keypair manually in most cases.

Keypairs can be listed on the Credentials tab of in the Users page. Active
keypairs are shown immediately, and to see the inactive keypairs, click
**Inactive** above the table.

![](../images/credential_list_tab.webp)

Like in Users tab, you can use the inline buttons in the keypair's row to view or
edit keypair details. Click the info icon button to see specific details of the keypair.
If necessary, you can copy the secret key by clicking the copy button.

![=520px](../images/keypair_detail_dialog.webp)

You can change the resource policy and rate limit of the keypair by clicking the **Edit** (pencil) button
in the keypair's row. The dialog is titled **Edit Keypair Resource Policy**; click **Save** to apply your
changes. Please keep in mind that if the **Rate Limit** value is small, API operations such as login may
be blocked.

![=500px](../images/keypair_update_dialog.webp)

You can also deactivate or reactivate the keypair by clicking the `Deactivate` button or `Activate` button in the keypair's row.
On the Inactive tab, you can also permanently delete a keypair: click the `Delete` button in the keypair's row and type the access key to confirm.
However, you cannot permanently delete a keypair if it is currently being used as a user's main access key.

![](../images/keypair_delete_button.webp)

![=520px](../images/keypair_delete_confirmation.webp)
<!-- TODO: Re-capture keypair_delete_confirmation.webp — shows the old UI. -->

<a id="bulk-activate-deactivate-credentials"></a>

### Activate or deactivate several credentials at once

Instead of working through the rows one by one, you can change the status of many keypairs in a single
step:

1. Select the keypairs with the row checkboxes.
2. A selection count appears in the toolbar, followed by a status button — **Deactivate** on the Active
   tab, **Activate** on the Inactive tab.
3. Click the button. A confirmation dialog states how many credentials are affected and what the change
   means for their owners.
4. Confirm to apply the change.

![](../images/credential_bulk_deactivate.webp)

If only part of the batch succeeds, the result message reports the number of credentials that were
changed and the number that failed. The selection is cleared whenever you switch tabs, change the
filter, sort the table, or move to another page.

<a id="create-credential"></a>

### Create a credential

If you accidentally deleted a keypair, you can create a new one for the user by clicking the
**Create Credential** button at the upper right corner.

![=500px](../images/add_keypair_dialog.webp)

The dialog contains the following fields:

- **User**: A searchable select listing the existing user accounts. Start typing to narrow the list, then
  pick the account the new keypair belongs to. Because the account is chosen from the list, it is no
  longer possible to submit an address that does not belong to a real user.
- **Resource Policy**: The keypair resource policy to apply to the new keypair.
- **Rate Limit (for 15 min)**: The maximum number of requests that can be sent to the Backend.AI server
  in 15 minutes. For example, if set to 1000 and the keypair sends more than 1000 API requests in 15
  minutes, the server throws an error and does not accept the request. This field is required and has no
  default value.

   The maximum accepted value is 50000. Entering a larger number shows the validation message
   `Rate Limit should be greater than zero and below 50000.` and blocks the submission, so the value you
   typed is never silently reduced. A value of 100 or less is accepted but shows a warning, because a
   small rate limit can block operations such as login.

<a id="share-project-storage-folders-with-project-members"></a>

## Share storage folders with project members

Every folder belongs to a project, and the members of that project can access it
without an invitation. A folder created in **My Project** is visible only to you,
while a folder created in a project you share with others is shared with all of
its members.

:::note
Creating a folder in a shared project may be restricted based on user permissions.
:::

In the user console, first switch to the project that will own the folder. On the Data page, click `Create Folder` to
open the folder creation dialog, choose that project in the **Target Project** field, then enter the folder name. The
field offers only the current project and **My Project**.
A new folder is created read-only; its default mount permission is changed
afterwards from the folder's **Share Folder** modal, under **Folder Info** →
**Edit**. The dialog can also set an [auto-mount](#automount-folder) for the new
folder, mounting it into every session created in that project.

![=650px](../images/group_folder_creation.webp)

After confirming that the folder has been created, log in with another project
member's account and check that the folder just created is displayed on their
Data page without any invitation procedure.

![](../images/group_folder_listed_in_B.webp)
<!-- TODO: Re-capture group_folder_listed_in_B.webp — shows the old UI. -->

<a id="admin-features"></a>

## Model deployment

<a id="admin-deployments-page"></a>
<a id="admin-serving-page"></a>

### Admin deployments page

![](../images/admin_serving_page.webp)

The Admin Deployments page has up to five tabs:

- **Deployments**: Displays the deployment list across all projects.
- **Model Store Management**: See the [Admin Model Store Management](#admin-model-store-management) section below.
- **Prometheus Preset**: Lets administrators manage reusable Prometheus query presets. See the [Prometheus Query Presets](#prometheus-query-presets) section below.
- **Deployment Presets**: Lets administrators manage reusable deployment presets that end users can apply when deploying a model. See the [Deployment Presets](#deployment-presets) section below.
- **Runtime Parameters**: Lets administrators define the parameters that users can set for a runtime. See the [Manage runtime parameters](#runtime-variant-presets) section below.

Each deployment's key-value labels appear in the **Labels** column. Use the row's **Edit labels** action to change them.

:::note
Each individual admin deployment has its own address under the Admin Deployments page,
`/admin/deployments/<deployment id>`. When you open a deployment from the Admin Deployments page, the
URL changes to this path so that the deployment detail can be linked to or bookmarked directly.
:::

#### Deployment detail page

When you open a deployment from the Admin Deployments page, the **Revisions** card on the Deployment Detail Page provides three tabs: **Current Revision**, **Revision History**, and **Audit Log**. These behave the same as on the user-facing Deployments page — for the full description of each tab, see the [Revisions Tab](#revisions-tab) section in the Model Deployment documentation.

- **Current Revision**: Shows the full configuration of the revision currently serving traffic. This includes a **Runtime Parameters** row that lists the runtime-variant parameter values configured for the revision, or `-` when there are none.
- **Revision History**: Lists every revision added to the deployment. Clicking a revision opens a detail view that shows the full configuration of that revision, including the **Runtime Parameters** row.
- **Audit Log**: Shows a record of actions performed on the deployment.

The **Audit Log** tab tracks all action history for the deployment. Each entry includes:

- **Time**: The timestamp when the action was performed.
- **Action**: The name of the action that wrote the record.
- **Operation**: The type of action performed.
- **Result**: The outcome of the operation: **Success**, **Failed**, **Denied**, **Running**, or **Unknown**.
- **Description**: The error or denial details, shown only when the result is **Failed** or **Denied**; other rows show `-`.
- **Duration**: The time taken to complete the operation.
- **Triggered By**: The user who initiated the action.
- **Client IP**: The IP address the action was requested from, shown exactly as the server reports it. It may be partially masked by the administrator's client IP masking policy, or `-` when it was not recorded.

You can filter entries by **Result**, **Action**, **Operation**, **Triggered By**, and a **Time** date-range picker.

<a id="admin-model-store-management"></a>

### Admin Model Store management

Superadmins can manage model cards through the **Model Store Management** tab on the Admin Deployments page. New model cards are added to the Model Store project automatically.

![](../images/admin_model_card_list_v2.webp)

The list provides the following columns:

- **Name**: The unique identifier of the model card.
- **Title**: The human-readable display name.
- **Category**: The model category (e.g., LLM).
- **Task**: The inference task type (e.g., text-generation).
- **Access Level**: Shows a green `Public` tag when the model card is publicly accessible, or a default `Private` tag otherwise.
- **Project**: The project that owns the model card.
- **Created At**: The timestamp when the model card was created.

You can narrow the list using the property filter bar at the top, which supports filtering by the following properties:

- **Name**: Filter by the model card's name (string match).
- **Project**: Filter by the owning project. Instead of typing a project identifier, you can pick from a searchable dropdown of the Model Store projects.
- **Storage Host**: Filter by the storage host of the linked folder. Instead of typing a value, pick the host from a dropdown of the hosts registered on this cluster; the equals and not-equals operators are both available.

Edit and delete action icons are shown directly in the **Name** cell of each row.

To delete multiple model cards at once, select the rows you want to remove using the checkboxes and click the red trash-bin button next to the selection count. A confirmation dialog appears before the cards are deleted.

#### Creating a model card

Click the `Create Model Card` button to open the creation modal. Fill in the following fields:

- **Name** (required): A unique identifier for the model card.
- **Title**: A human-readable display name.
- **Description**: A detailed description of the model.
- **Author**: The model creator or organization.
- **Model Version**: The version of the model.
- **Task**: The inference task type (e.g., text-generation).
- **Category**: The model category (e.g., LLM).
- **Framework**: The ML framework used (e.g., PyTorch, TensorFlow). This is a tag input — type a value and press **Enter** or type a **comma** to add each entry.
- **Label**: Tags for categorization and filtering. Like **Framework**, this is a tag input — press **Enter** or type a **comma** to add each tag.
- **License**: The license under which the model is distributed.
- **Architecture**: The model architecture (e.g., Transformer).
- **README**: A markdown README for the model.
- **Model Storage Folder** (required): The storage folder containing the model files. Only folders of the Model Store project can be selected. If there is no such project, an error is shown instead of the list.
- **Access Level**: Controls who can see the model card in the user-facing Model Store.

   * `Private` (default): Not listed in the Model Store. Superadmins can see the card on this tab.
   * `Public`: Listed in the Model Store.

![=520px](../images/model_card_create_modal.webp)

#### Editing a model card

Click the edit icon next to the model card name to modify an existing model card. The edit modal opens with previously entered fields already filled in.

#### Deleting model cards

You can delete an individual model card by clicking the delete icon next to its name and typing the confirmation text shown in the dialog, or perform bulk deletion by selecting multiple model cards with the row checkboxes and clicking the red trash-bin button next to the selection count.

![=520px](../images/model_card_delete_with_folder.webp)

The deletion confirmation dialog includes an **Also delete the associated model folder** option:

- When this option is checked, the storage folder (vfolder) linked to the model card is moved to the trash at the same time the model card is removed. A trash notification appears so superadmins can confirm that the linked folder was sent to the trash, and the folder can be restored (or permanently deleted) from **Data > Trash** if needed. Note that deleting the associated folder also removes every other model card that references the same folder.
- When this option is unchecked, only the model card record is removed; the linked storage folder remains untouched and can be reused for another model card.

The same behavior applies to **bulk deletion** (the label becomes **Also delete the associated model folders**): each selected model card's linked storage folder is moved to the trash when the option is checked, and one trash notification is shown.

<a id="prometheus-query-presets"></a>

## Prometheus query presets

Backend.AI lets administrators define reusable **Prometheus query presets** that auto-scaling rules and other monitoring features can reference by name. A preset bundles a metric name, a PromQL query template, an optional time window, and optional filter / group labels so operators do not have to retype the same query for every rule.

The presets are managed from the **Prometheus Preset** tab on the Admin Deployments page (`/admin/deployments?tab=prometheus-preset`).

:::note[Superadmin only: live preview in the Auto Scaling Rule editor]
When a superadmin opens the Auto Scaling Rule editor for a deployment, sets **Metric Source** to `Prometheus`, and selects a preset, a live **Current value** preview appears below the preset selector showing the latest metric value from Prometheus. This preview is only visible to superadmin accounts.
:::

![](../images/admin_prometheus_preset_list.webp)

<a id="prometheus-preset-list-and-filter"></a>

### List & filter

The preset table lists all Prometheus query presets across the cluster. The main columns are:

- **Name**: A unique, human-readable identifier for the preset. The cell also exposes inline **Edit** and **Delete** actions.
- **Metric Name**: The name of the metric that the query reports. Auto-scaling rules show the **Name** of the preset instead.
- **Query Template**: The PromQL expression that will be executed. The cell is **copyable** — hover over the value and click the copy icon to copy the full template to the clipboard. This is useful when you want to paste the template into a Prometheus UI to verify the result.
- **Time Window**: The default look-back window (for example, `5m`) used when the query references a range vector.
- **Category Name**: The optional category the preset belongs to.
- **Filter Labels** / **Group Labels**: The optional labels that consumers can apply on top of the preset.

Other columns, such as **ID**, **Description**, and **Created At**, are hidden by default. Turn them on in the column settings.

You can search and narrow the list with the property filter above the table, and change the sort order by name, creation time, or update time. The **Category** property can be selected from the categories defined on this cluster instead of typing a category ID.

<a id="prometheus-preset-column-settings"></a>

### Column settings persistence

The table includes a column-settings control that lets you hide columns you do not need and reorder the visible columns. Your choices are **saved to your account**, so the table opens with your preferred layout the next time you visit the tab. Resetting the column settings restores the default Backend.AI layout.

<a id="prometheus-preset-create"></a>

### Create a preset

Click **Create Preset** above the table to open the **Create Preset** modal.

![=520px](../images/admin_prometheus_preset_create_modal.webp)

The modal contains the following fields:

- **Name**: The preset's unique name. Must be unique across all Prometheus query presets.
- **Description**: A free-form description shown alongside the preset in selectors.
- **Category**: An optional category for grouping related presets. This is a dropdown listing the categories defined on the server, not a free-text field; leave it empty for **No category**. While the category list is still loading, the field shows a loading indicator and the rest of the form stays usable.
- **Metric Name**: The name of the Prometheus metric that the query uses.
- **Query Template**: The PromQL expression to execute. As you type, a **live preview** area below the field shows what value the template returns against your Prometheus instance, so you can verify the template works before saving. The preview is debounced and updates automatically as you edit.
- **Time Window**: The default range-vector window, for example `5m`. Leave empty if the query does not use a range vector.
- **Filter Labels**: Optional list of label selectors that consumers can apply on top of the preset.
- **Group Labels**: Optional list of labels to group the query result by.

Click **Create** to save the preset. On success, the preset appears in the list and a confirmation toast is shown.

:::note
The dialog starts from a clean slate every time you open it. Values you typed in a previous session —
or the values of a preset you were editing a moment ago — never carry over into the next **Create Preset**
or **Edit Preset** dialog.
:::

<a id="prometheus-preset-edit"></a>

### Edit a preset

Click the **Edit** action in the **Name** cell of a preset row to open the **Edit Preset** modal. The modal is pre-populated with the preset's current values and exposes the same fields as the Create dialog, including the live preview area for the Query Template.

![=520px](../images/admin_prometheus_preset_edit_modal.webp)

Click **Save** to apply your changes. Consumers of the preset (for example, auto-scaling rules referencing it) automatically pick up the new query template the next time they evaluate the metric.

<a id="prometheus-preset-delete"></a>

### Delete a preset

Click the **Delete** action in the **Name** cell of a preset row to open the deletion confirmation modal.

:::danger
Deleting a Prometheus query preset is **permanent and cannot be undone**. Auto-scaling rules and other features that reference the deleted preset will lose their query template and may stop functioning until they are reconfigured to point at a different preset.
:::

Because deletion is irreversible, the dialog requires you to **type the preset's name** into the confirmation input before the **Delete** button becomes enabled. Type the exact preset name shown in the dialog title and click **Delete** to confirm.

<a id="deployment-presets"></a>

## Deployment presets

A **Deployment Preset** is a reusable, administrator-curated bundle of deployment settings — image, runtime, resource slots, cluster mode, environment variables, startup command, replica count, visibility, and other defaults — that end users can apply when they create a model deployment from a storage folder. Presets let administrators publish a small set of vetted, known-good deployment shapes (for example, *vLLM-GPU-Large* or *SGLang-CPU-Small*) so that end users can deploy a model without having to choose every advanced field from scratch.

![](../images/deployment_preset_list.webp)

### What is a deployment preset?

A Deployment Preset captures the defaults of a model deployment so that:

- **Administrators** can offer end users a curated catalog of deployment shapes that match the organization's hardware and policy constraints.
- **End users** can pick a preset when deploying a model from the Data page (via the *Create New Deployment with Preset* flow) and skip filling in advanced fields manually.
- **Operators** can ensure that production deployments use consistent resource allocations, runtimes, and visibility defaults across the organization.

Each preset stores the following deployment defaults:

- **Basic Info**: Name, description, runtime variant, and image.
- **Runtime Parameters**: Serving-framework parameters for vLLM or SGLang runtimes, including custom arguments the server does not define (not shown for the Custom runtime).
- **Resources**: Resource slots (CPU, memory, GPU), shared memory (SHM), and resource options.
- **Cluster**: Cluster mode (Single Node or Multi Node) and cluster size.
- **Model & Execution**: Startup command, bootstrap script, and environment variables.
- **Service Configuration**: Execution mode (Shell or Exec), shell, command, and port — stored for runtimes that read their configuration from the model folder, such as Custom.
- **Health Check**: Optional periodic health check, gated behind an *Enable Health Check* toggle.
- **Pre-Start Actions**: Actions to run before the model service starts.
- **Model Definition** (optional): The served model's name and path, plus optional metadata.
- **Deployment**: Replica count, revision history limit, and the *Open to Public* visibility default.

<a id="managing-deployment-presets"></a>

### Managing deployment presets

Only administrators can create, edit, or delete deployment presets. Administrators manage them from the **Deployment Presets** tab on the Admin Deployments page.

![](../images/admin_deployment_preset_list.webp)

The list view shows each preset with its key fields. From this list, administrators can:

- Filter presets by name or runtime.
- Create, edit, or delete a preset.

The following columns are visible by default: **Name** (with inline edit and delete actions), **Runtime**, **Image** (displayed in `<canonicalName>@<architecture>` format and copyable), **Replicas**, **Created At**, and **Modified At**.

Additional columns are hidden by default and can be shown using the column-settings gear button (⚙) at the right of the table header: **Description**, **Startup Command**, **Cluster**, **Strategy**, **Open to Public** (shown as a Public/Private tag), and **Revision History Limit**. Your column choices are persisted per browser across sessions.

#### Create a deployment preset

1. Click the **Create Preset** button at the top right of the preset list.
2. Fill in the fields of the preset form. The form has three steps — **Basic Info**, **Model & Execution**, and **Review** — and is organized into the following cards:

   - **Basic Info**:
      * **Name** (required): A unique preset name (for example, `vLLM-GPU-Large`).
      * **Description**: A short summary of the preset's intended use.
      * **Runtime** (required): The runtime variant (for example, vLLM, SGLang, or Custom).
      * **Runtime Parameters** (appears only when a non-Custom runtime such as **vLLM** or **SGLang** is selected): The serving framework parameters for this preset. Search for a parameter by flag, name, or description in the **Add parameter** input to add it, then set its value in the row that appears. Parameters you do not add use the runtime's default values. A flag the server does not define is added as a **Custom** argument; when you save the preset, custom arguments are stored in `VLLM_EXTRA_ARGS` (vLLM) or `SGLANG_EXTRA_ARGS` (SGLang), after any value you entered in that environment variable yourself. The **Review** step lists the custom arguments together with the runtime parameters.
      * **Service Configuration** (appears when the selected runtime reads its configuration from the model folder, such as Custom): **Execution** (**Shell** or **Exec**), **Shell**, **Command** / **Command (argv)**, and **Port** — the same fields as the Add Revision modal, described in [Service configuration](#service-configuration) on the Deployments page. Leaving **Port** blank makes deployments created from this preset inherit the runtime variant's default port.
      * **Health Check**: This section has an **Enable Health Check** toggle, which is **off** by default. When the toggle is off, the health check fields are hidden. When you turn it on, the health check fields appear and become configurable: Path, Interval, Max Retries, Max Wait Time, Status Code, and Startup Grace Period. Each of these fields is optional — a field left blank keeps its default value.
      * **Pre-Start Actions**: Actions to execute before the model service starts. Click **Add Pre-Start Action** to add a row, then fill in **Action** and **Args (JSON)**.
      * **Image** (required): The container image to use when deploying. Images are listed in `<canonicalName>@<architecture>` format (for example, `cr.backend.ai/stable/pytorch:2.1-cuda12.1@aarch64`), which helps distinguish images by CPU architecture on mixed-architecture clusters.
   - **Resources**: Resource slots (CPU, memory, GPU), shared memory, and resource options (key/value pairs).
   - **Cluster**: Cluster mode (Single Node or Multi Node) and cluster size. Select Multi Node only if your cluster is set up for it. Otherwise, sessions created from the preset fail to start.
   - **Deployment**:
      * **Replica Count** (required): Default number of replicas created from this preset.
      * **Revision History Limit**: Number of past revisions kept for each deployment created from this preset.
      * **Open to Public**: A checkbox controlling whether the endpoint of deployments created from this preset is reachable without an access token by default.
   - **Model & Execution**: **Startup Command**, bootstrap script, and environment variables. The Startup Command field shows a shell-syntax hint (`Shell syntax: /bin/bash -c "cmd1; cmd2"`) because the command is executed as `/bin/bash -c <command>`. This means you can use shell operators such as `;`, `|`, and `&&` directly in the field.
   - **Model Definition** (optional): A switch in the card header turns the model definition on. When it is on, fill in **Model Name** and **Model Path** — both required — and, optionally, expand the **Metadata** section for the served model's title, author, version, license, description, task, category, architecture, framework, and labels.

   ![=800px](../images/deployment_preset_create_modal.webp)

   ![=768px](../images/deployment_preset_service_configuration.webp)

3. On the **Review** step, check the summary and click `Create` to save. A success notification confirms the preset has been created.

Use **Startup Command** for preparation work — installing packages, fetching assets, writing config files. Use **Command** for the command that actually launches the serving framework. The placeholder text on each field shows an example of the right kind of command.

:::tip
If a required field is missing or invalid, the `Create` button on the **Review** step stays disabled until the error is resolved. Required fields show inline validation messages as you type.
:::

#### Edit a deployment preset

1. From the preset list, click the **Edit** button on the preset row.
2. The preset form opens with the preset's current values pre-filled. The steps and sections are identical to the create flow. Custom arguments saved in `VLLM_EXTRA_ARGS` or `SGLANG_EXTRA_ARGS` appear as **Custom** rows under **Runtime Parameters** rather than in the environment variable list.
3. Adjust the fields as needed, then click `Save` on the **Review** step to save your changes.

![](../images/deployment_preset_edit_wizard.webp)

Editing a preset only changes the defaults for **future** deployments. Existing deployments that were already created from this preset are not modified.

#### Delete a deployment preset

1. From the preset list, click the **Delete** button on the preset row.
2. A typed-confirmation dialog appears asking you to type the preset's name to confirm. The **Delete** button stays disabled until the typed value matches the preset name exactly.
3. Type the preset's name, then click **Delete** to confirm.

:::danger
Deleting a deployment preset is **irreversible**. The preset itself is removed, but deployments that were already created from it continue to run unaffected. Future deployments can no longer reference this preset.
:::

<a id="using-a-preset-when-deploying-a-model"></a>

### Using a preset when deploying a model

End users apply a deployment preset through the **Create New Deployment with Preset** modal, which opens when you deploy a model from a storage folder on the Data page.

1. From the Data page of a project, not of the admin console, locate the model folder you want to deploy.
2. Click **Deploy as Service** on the folder row.
3. The **Create New Deployment with Preset** modal opens. Select the deployment preset to apply and the target resource group. If only one preset and one resource group are available, the deployment is created right away without the modal.
4. To inspect the preset's configuration before deploying, click the **ⓘ** (Info) button next to the preset selector to open the **Deployment Preset Detail** view.
5. Click **Deploy** to create the deployment using the selected preset's values.

![](../images/vfolder_deploy_preset_detail.webp)

The **Deployment Preset Detail** view shows the main settings of the preset — image, runtime, resources, cluster mode, replica count, and visibility. If the preset has a model definition, it also includes a **Health Check** card:

- When health check is enabled in the preset: the card shows **Enabled** along with the configured Path, Interval, Max Retries, Max Wait Time, Status Code, and Startup Grace Period.
- When health check is disabled: the card shows **Disabled**.

For advanced configuration, go to the Deployments page and create a new deployment manually. The revision-add modal offers two modes: **Preset Mode** (applies the preset directly) and **Advanced Mode**, where the deployment launcher opens pre-filled with the preset's values so you can review and adjust them — image, runtime variant, resource slots, shared memory, resource options, cluster mode, cluster size, startup command, and environment variables — before confirming. The resource group, replica count, revision history limit, and **Open to Public** visibility belong to the deployment, not to a revision, so they are not in this modal. Editing a field in **Advanced Mode** does **not** modify the underlying preset; it only changes the values used for that one deployment.

<a id="runtime-variant-presets"></a>

## Manage runtime parameters

The **Runtime Parameters** tab on the Admin Deployments page (`/admin/deployments`) defines the individual parameters that a runtime exposes. Each entry describes one parameter — the key it is passed to the container as, its value type, its default, and how it is rendered — and together they make up the parameters that users can add in the **Runtime Parameters** section when they add a deployment revision (see [Runtime parameters](#runtime-parameters) on the Deployments page).

![](../images/runtime_variant_preset_list.webp)

Above the table sit a property filter (**Name**, **Runtime**), a refresh button, and the **Create Parameter** button. The **Runtime** value is chosen from a dropdown of the runtimes defined on this server instead of being typed as an ID, and the resulting filter tag shows the runtime's name. The following columns are shown by default:

- **Name**: The parameter's name. This column also carries the per-row edit and delete buttons.
- **Runtime Variant (ID)**: The runtime the parameter belongs to, shown as the runtime's name followed by its ID in parentheses. The ID has a copy button next to it.
- **Parameter Target**: How the value reaches the container — **Environment Variable** or **Command-line Argument**.
- **Value Type**: **String**, **Integer**, **Float**, **Boolean**, or **Flag**.
- **UI Type**: The control this parameter is rendered with in the deployment form — **Text Input**, **Number Input**, **Checkbox**, **Select**, or **Slider**. A control that this version of the WebUI does not recognize is shown as its stored value, and `-` means no control is configured. In the deployment form, a parameter whose configured control cannot render its value type falls back to a plain text input.
- **Key**: The environment variable name or command-line argument the value is passed as.
- **Default Value**: The value the runtime uses when the user leaves the parameter unchanged.
- **Required**: Whether the parameter must be supplied when a revision is built from this runtime.
- **Rank**: Display ordering among parameters of the same runtime. Lower values are shown first.
- **Created At**: When the parameter was created.

**Description**, **Category**, **Display Name**, and **Modified At** are hidden by default and can be shown with the column visibility gear button (⚙) at the right of the table header.

### Create or edit a runtime parameter

Click **Create Parameter** above the table to open the **Create Parameter** modal, or the edit button on a row to open **Edit Parameter** with the current values pre-filled. The runtime variant of an existing parameter cannot be changed.

![=720px](../images/deployment_create_parameter_modal.webp)

The modal contains the following fields, in the order they appear:

- **Runtime Variant**: The runtime this parameter belongs to. Required.
- **Name**: A readable name for the parameter, for example `Tensor Parallel Size`. Required.
- **Description**: What the parameter controls and how it affects inference behavior. Shown with the parameter in the deployment form.
- **Category**: The UI category used to organize related parameters together. The category is shown next to each parameter in the list of the **Add parameter** input. The field is free text; categories already in use are listed in its placeholder as a hint.
- **Display Name**: The label shown for the parameter in the revision details. When it is empty, **Name** is shown there. In the deployment form, the row of the parameter shows its **Key**.
- **Parameter Target**: **Environment Variable** or **Command-line Argument**. Required.
- **Value Type**: **String**, **Integer**, **Float**, **Boolean**, or **Flag**. Required. Choose the value type before the **UI Type** below: changing it clears the selected control, because a control picked for the previous type may no longer be able to render the new one.
- **UI Type**: The control used to render this parameter in the deployment form. Leave it empty to render the parameter as a plain text input. Only the controls that can render the selected **Value Type** can be chosen; the others are disabled. Choosing a type reveals its own settings:
   * **Text Input** (String, Integer, Float): **Input Placeholder** — the hint text shown while the field is empty.
   * **Number Input** (Integer, Float): **Minimum** and **Maximum**. A value outside the range shows a warning on the deployment form but is still accepted.
   * **Checkbox** (Boolean, Flag): No additional settings.
   * **Select** (String): **Choices** — one **Value** / **Label** row per option. Click **Add Choice** to add a row and the trash button to remove one; at least one choice is required.
   * **Slider** (Integer, Float): **Minimum** and **Maximum** (both required, and the maximum must be greater than the minimum) and **Step**, the increment the slider moves by (defaults to `1`).
- **Key**: The environment variable name or command-line argument the value is passed as, for example `TENSOR_PARALLEL_SIZE`. Required.
- **Default Value**: The value the runtime uses when the user leaves the parameter unchanged. It is shown as the field's placeholder in the deployment form rather than pre-filled, so a required parameter still asks for an explicit value. A slider is the exception: it starts at the default value, or at its minimum when there is no default.
- **Requirement**: Select the **Required** checkbox to make users supply this parameter when they build a revision. Required parameters show a red asterisk (`*`) in the deployment form.
- **Rank** *(edit only)*: Display ordering among parameters of the same runtime. Lower values are shown first.

:::note
A parameter that was stored with a control and a value type that do not fit each other — for example one created through the API — opens with a warning that the saved value type cannot be rendered by the saved UI type. If you save without changing it, the field is marked with **The selected UI type cannot render this value type.** Change either half to resolve it before saving.

On a server that does not offer the **UI Type** field, the pairing is enforced from the other side: the control already stored on the parameter restricts which **Value Type** entries you can choose.
:::

Click `Create` (or `Save` when editing) to store the parameter. A notification confirms that the runtime parameter has been created or updated, and the list refreshes.

### Delete a runtime parameter

Click the delete button on the parameter row. A typed-confirmation dialog appears asking you to type the parameter's name; the **Delete** button stays disabled until the typed value matches exactly.

:::danger
Deleting a runtime parameter is **irreversible**. The parameter disappears from the **Runtime Parameters** section of every deployment form that uses this runtime variant.
:::

<a id="manage-resource-policy"></a>

## Manage resource policies

<a id="keypair-resource-policy"></a>

#### Keypair resource policy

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

To change a resource policy, click the **Edit** (pencil) action in the Name column of the policy. In the
**Edit Keypair Resource Policy** dialog, every option is editable except for the policy name, which serves
as the primary key for distinguishing resource policies in the list. Uncheck the Unlimited checkbox
at the bottom of CPU, RAM, and fGPU, and set the resource limits to the desired
values. Ensure that the allocated resources are less than the total hardware
capacity. In this case, set CPU, RAM, and fGPU to 2, 4, and 1 respectively.
Click **Save** to apply the changed resource policy.

![](../images/update_resource_policy.webp)

About details of each option in resource policy dialog, see the description below.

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
  - Concurrent Sessions: Maximum number of concurrent compute sessions per user,
    with all keypairs of the user together.
    If this value is set to 3, for example, users bound to this resource policy
    cannot create more than 3 compute sessions simultaneously.
  - Idle timeout (s): Configurable period of time during which the user can
    leave their session untouched. If there is no activity at all on a
    compute session for idle timeout, the session will be garbage collected
    and destroyed automatically. The criteria of the "idleness" can be
    various and set by the administrators.
  - Max Concurrent SFTP Sessions: Maximum number of concurrent SFTP sessions per user,
    with all keypairs of the user together.

- Folders
  - Allowed hosts: The storage hosts that this policy opens to its users.
    Users can also access the hosts that their domain or project allows, so
    removing a host here does not block it while one of those still allows it.
    To block a host, remove it everywhere it is allowed.
    A host you add starts with every permission. To narrow them, see
    [User folder permissions](#user-folder-permission).

In the keypair resource policy list, check that the **Resource Policy** value of the default
policy has been updated.

![=527px](../images/keypair_resource_policy_update_check.webp)

You can create a new resource policy by clicking the **Create** button at the top right of the table.
Each setting value is the same as described above.

To create a resource policy and associate it with a keypair, go to the
Credentials tab of the Users page, click the **Edit** (pencil) action located in the
**User ID** column of the desired keypair, and select the policy in the
**Resource Policy** field. Only the policy of the user's main access key counts.
A policy on another keypair of the user has no effect.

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

#### User resource policy

Backend.AI supports user resource policy management. While each
user can have multiple keypairs, a user can only have one user resource policy. In the user
resource policy page, users can set restrictions on various settings related to folders such as
Max Folder Count and Max Folder Size, as well as individual resource limits like Max Session
Count Per Model Session and Max Customized Image Count.

Max Folder Count and Max Folder Size of this policy apply to the folders created without choosing a
project: by importing a GitHub or GitLab repository, or by creating a folder through the API without
naming a project. Max Folder Count also counts the folders cloned through the API and the folders that
users created for themselves before version 26.10. Max Folder Size is used only when the first folder
without a chosen project is created on a storage host. After that, [set a quota](#set-user-quota). For the folders created in
**My Project**, use the [project resource policy](#project-resource-policy) of the user's personal project.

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
- Max Folder Size: The maximum size of all folders of the user together on a storage host. At the
  limit, no more data can be written. It applies only on storage that supports quotas, and a change does
  not reach hosts where the user already has a folder. There, [set the quota](#set-user-quota) instead.
  If set to Unlimited, it is displayed as "∞".
- Max Concurrent Logins: The maximum number of concurrent login sessions allowed for the user.
  If set to Unlimited, it is displayed as "∞".
- Max Session Count Per Model Session: The maximum number of sessions per model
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

#### Project resource policy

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
- **Max Folder Count**: The maximum number of folders that one project can have.
  If the project folder count exceeds this value, the administrator will not be able to create
  a new project folder. If set to Unlimited, it will be displayed as "∞".
- **Max Folder Size**: The maximum size of all folders of the project together on a storage host. At the
  limit, no more data can be written. It applies only on storage that supports quotas, and a change does
  not reach hosts where the project already has a folder. There, [set the quota](#set-project-quota) instead.
  If set to Unlimited, it is displayed as "∞".
- **Max Network Count**: The maximum number of networks that can be created for the project. If set to Unlimited, it is displayed as "∞".

The meaning of each field is similar to the user resource policy. The difference is that the
project resource policy is applied to the project folders, while the user resource policy is
applied to the folders created without choosing a project. The folders created in **My Project** are
project folders of the user's personal project. To change how many can be created, assign a project
resource policy to that project on the [Projects page](#manage-projects). From server version 26.10.3,
its **Max Folder Count** counts all folders in **My Project**. **Max Folder Size** is used only when the first folder of the project is
created on a storage host. After that, [set a quota](#set-project-quota).

If you want to make changes, click the **Edit** (pencil) action in the Name column; the dialog is titled
**Edit Project Resource Policy** and its submit button reads **Save**. Resource policy
names cannot be edited. To delete a policy, click the **Delete** (trash can) action and type the policy name to confirm.

:::note
Changing a resource policy may affect all projects that use that policy,
so use it with caution.
:::

You can select and display only the columns you want by clicking the `Setting (Gear)` button at the
bottom right of the table.

<a id="unified-view-for-pending-sessions"></a>

## Unified view for pending sessions

The Admin Session page has two tabs. **Sessions** lists every compute session in the cluster, and
**Pending Sessions** provides a unified view of all pending sessions within a
selected resource group. The index number displayed next to the status indicates the queue position in
which the session will be created once sufficient resources become available.

![](../images/scheduler_page.webp)

Use the **Resource Group** selector above the list to choose which group's pending queue is shown. It
is searchable and lists every active resource group in the cluster, sorted by name. Your choice is kept in the page URL as a `resourceGroup` query
parameter, so you can bookmark or share the tab and come back to the same group; if the URL names a
group that no longer exists or is no longer active, the first active resource group is shown instead.

Similar to the Session page, you can click the session name to open a drawer that
displays detailed information about the session.

The pending session list also shows each session's **Priority**, which orders the pending queue. To
change it, click the **Settings** (gear) action on a session row, or select one or more pending
sessions with the checkboxes and click the **Settings** button above the list. Either way, the
**Session Settings** dialog opens; set **Priority** to a value between 0 and 100 and click **Save**. A
message confirms that the session priority has been successfully updated. Priority can only be changed
while a session is in the `PENDING` status.

:::note
The **Priority** column and the priority editing actions are shown only when the Backend.AI Manager is
version 26.4.0 or later.
:::

On the **Sessions** tab, you can use the property filter to narrow the list — by **Session ID** when
needed, by the session's owner (email or full name), by its project, and by session
attributes such as result, cluster mode, priority, and creation or termination time.

Exporting the list as a CSV file applies the property filter currently in effect, so you can narrow the
list first and export only the sessions you need. Filter conditions the export does not support are
ignored, so the exported file may contain more sessions than the table shows. A few waiting
sessions, for example with the status `DEPRIORITIZING`, are missing from it.

When the experimental **Session resource grid view** feature is enabled in User Settings (refer to the
[Experimental features](#experimental-features) section), the **Sessions** tab shows a **View mode**
control next to the refresh button that switches between **Table** and **Grid**. The grid displays one
cell per session, colored by that session's live resource utilization. For a description of the grid's
own controls, refer to the [Session List View](#session-list-view-and-refresh) section.

<a id="fair-share-scheduler"></a>

## Fair share scheduler

To open the Fair Share Scheduler page, select **Scheduler** in the admin sidebar menu. This feature allows superadmins to manage fair share scheduling weights
across a hierarchical structure of resource groups, domains, projects, and users.

Fair share scheduling allocates compute resources based on historical usage patterns,
ensuring that resources are distributed fairly among users. Users who have consumed fewer
resources in the past receive higher scheduling priority, while those who have used more
resources are given lower priority. Superadmins can fine-tune this behavior by adjusting
weights at each level of the hierarchy.

:::note
The Fair Share Scheduler is only available when a resource group's scheduler type is set
to `Fair Share`. To configure the scheduler type for a resource group, refer to the
[Manage resource group](#manage-resource-group) section.
:::

To access this feature, click the **Scheduler** menu item in the sidebar of the administration pages.
The page displays a Fair Share Setting tab with a 4-step drill-down interface.

![](../images/fair_share_resource_group_page.webp)

The page is organized into four hierarchical steps:

1. **Resource Group**: Configure core fair share parameters for each resource group
2. **Domain**: Set weights for domains within a resource group
3. **Project**: Set weights for projects within a domain
4. **User**: Set weights for individual users within a project

A step indicator bar at the top of the page shows your current position in the hierarchy.
Completed steps display the name of the selected item. You can click on any completed step
to navigate back to that level.

![](../images/fair_share_step_indicator.webp)

If the selected resource group does not have its scheduler type set to `Fair Share`, a
warning alert is displayed indicating that the Fair Share Scheduler is not enabled for that
resource group.

![](../images/fair_share_scheduler_warning.webp)

<a id="fair-share-resource-group-warnings"></a>

The page also warns when the entity you are looking at cannot actually use the resource group you drilled
into. Because the check is made against the domain or project you selected on the way down, the warning
follows your current position in the hierarchy instead of reflecting a stale selection:

- On the **Domain** step, a warning icon appears next to any domain for which the selected resource group
  is not allowed. Hovering the icon explains that the group may still be allowed in the domain's
  sub-projects.
- On the **Project** step, the same icon marks projects for which the selected resource group is not
  allowed.
- On the **User** step, a warning states that users under the selected project cannot use the selected
  resource group.

The matching alert is repeated inside the weight setting modal, so the mismatch is visible at the moment
you edit a weight rather than only in the table.

At each step, the following common features are available:

- **Filter**: A property filter above the table narrows the rows. The Resource Group step filters by
  **Name**, **Description**, **Active status**, and **Public Status**; the Domain and Project steps
  filter by **Name** and **Active status**. On managers that do not support combined filter
  conditions, only **Name** is offered and one condition can be applied at a time.
- **Pagination**: Navigate through results with configurable page size.

### Resource group

The Resource Group step displays a table of all resource groups with their fair share configuration.

![](../images/fair_share_resource_group_page.webp)

The table includes the following columns:

- **Name**: The resource group name. Click the name to drill into the domain-level settings for that resource group. The **Settings** (gear) action in this column opens the fair share settings of the resource group.
- **Allocation**: Resource usage showing used/capacity for each resource type allocated to the resource group (e.g., CPU, Memory, CUDA GPU).
- **Resource Weight**: Per-resource-type weights. Displays "default" if using the default weight.
- **Default Weight**: The fallback weight value for domains, projects, and users without a specified weight.
- **Decay Unit**: The period (in days) for aggregating usage.
- **Half Life**: The period (in days) over which the usage reflection rate decreases by half.
- **Lookback**: The range (in days) of usage history reflected in calculations.
- **Status**: Whether the resource group is **Active** or **Inactive**.
- **Created At**: The creation timestamp.

### Resource group fair share settings

Click the **Settings** (gear) action in the **Name** column of a resource group to open its
fair share settings modal.

![=520px](../images/fair_share_resource_group_setting_modal.webp)

:::warning
Changes are not immediately reflected in Fair Share calculations and may take
approximately 5 minutes due to the calculation cycle.
:::

The modal contains the following fields:

- **Resource Group**: Read-only field showing the resource group name.
- **Half Life**: The period over which the usage reflection rate decreases by half, specified in days (minimum 1). For example, if set to 7 days, usage from 7 days ago is calculated at 50%, and usage from 14 days ago at 25%. It is recommended to set this as a multiple of the decay unit.
- **Lookback**: The range of usage history reflected in Fair Share calculations, specified in days (minimum 1). Usage prior to this period is excluded from calculations. It is recommended to set this as a multiple of the half life.
- **Default Weight**: The default value applied to domains, projects, and users without a specified weight (minimum 0, step 0.1).
- **Resource Weights**: Per-resource-type weights (e.g., CPU, Memory, GPU), each with a minimum value of 0 and step 0.1. This section is only displayed if resource weights exist for the resource group.

### Domain

After selecting a resource group, the Domain step displays a table of domains with their
fair share weights and usage within that resource group.

![](../images/fair_share_domain_page.webp)

The table includes the following columns:

- **Name**: The domain name. Click the name to drill into project-level settings for that domain. The **Settings** (gear) action in this column opens the weight setting modal.
- **Weight**: The current weight value. Displays "default" if using the default weight.
- **Fair Share Factor**: The scheduling priority calculated by the scheduler. Higher values indicate higher priority.
- **Resource Allocation**: Average daily decayed resource usage per resource type (CPU, Memory, GPU / Day).
- **Status**: Whether the domain is **Active** or **Inactive**.
- **Modified At**: The last modification timestamp.
- **Created At**: The creation timestamp.

You can select multiple rows using the checkboxes on the left side of the table. When rows
are selected, two additional buttons appear:

- **Show Usage** (chart icon): Opens the Usage History modal for the selected items.
- **Bulk Edit** (pencil icon): Opens the weight setting modal to edit weights for all selected items at once.

### Project

After selecting a domain, the Project step displays a table of projects with the same
column structure as the Domain step. Click a project name to drill into the User step.

![](../images/fair_share_project_page.webp)

The same bulk operations (Show Usage and Bulk Edit) are available when rows are selected.

### User

After selecting a project, the User step displays a table of individual users with their
fair share weights and usage.

![](../images/fair_share_user_page.webp)

The table includes the following columns:

- **Email**: The user's email address. The **Settings** (gear) action in this column opens the weight setting modal.
- **Name**: The user's name.
- **Weight**: The current weight value. Displays "default" if using the default weight.
- **Fair Share Factor**: The scheduling priority calculated by the scheduler.
- **Resource Allocation**: Average daily decayed resource usage per resource type.
- **Modified At**: The last modification timestamp.
- **Created At**: The creation timestamp.

The same bulk operations (Show Usage and Bulk Edit) are available when rows are selected.

### Editing fair share weights

To edit the fair share weight for a domain, project, or user, click the **Settings** (gear) action
in the first column (**Name**, or **Email** in the User step) of the desired row. This opens the weight setting modal.

![=520px](../images/fair_share_weight_setting_modal.webp)

:::warning
Changes are not immediately reflected in Fair Share calculations and may take
approximately 5 minutes due to the calculation cycle.
:::

In single-edit mode, the modal displays the entity name (read-only) and a weight input field.

- **Weight**: The multiplier that determines Fair Share scheduling priority. Higher weight results in higher priority. The default value is "1.0". A weight of "2.0" has twice the priority of "1.0". The minimum value is 0 with a step of 0.1.

To edit weights for multiple items at once, select the desired rows using the checkboxes in the
table, then click the Bulk Edit (pencil icon) button. In bulk-edit mode, the modal displays a
tag list of all selected entities and a single weight input that will be applied to all of them.

![=520px](../images/fair_share_weight_bulk_edit_modal.webp)

:::note
If the selected resource group does not have its scheduler type set to `Fair Share`,
a warning alert is displayed in the modal.
:::

### Viewing usage history

To view the usage history for domains, projects, or users, select the desired rows using
the checkboxes in the table, then click the Show Usage (chart icon) button. This opens
the Usage History modal.

![](../images/fair_share_usage_bucket_modal.webp)
<!-- TODO: Re-capture fair_share_usage_bucket_modal.webp once the usage graph actually renders in the modal (the 2026-09-28 capture showed no graph, so the previous screenshot is kept). -->

The modal displays the following:

- **Date range picker**: Select a date range for the usage history. Presets are available for Last 7 Days, Last 30 Days, and Last 90 Days.
- **Refresh button**: Manually refresh the usage data.
- **Context information**: Shows the resource group, domain, and project (depending on the current step).
- **Selected entities**: Displayed as tags showing the names of the selected items.
- **Usage chart**: A chart showing the average daily resource usage over the selected period.

<a id="manage-images"></a>

## Manage images

Admins can manage images, which are used in creating a compute session, in the
Images tab of the Environments page. In the tab, meta information of all images
currently in the Backend.AI server is displayed. You can check information such
as registry, architecture, namespace, image name, digest, and minimum
resources required for each image. For images downloaded to one or more agent
nodes, there will be an `installed` tag in the Status column. Private images
additionally show a `Private` tag in the Status column, and a private image
cannot be selected in the session launcher even when it is installed.

![](../images/image_list_page.webp)


The image list displays additional columns for more detailed image information:

- **Architecture**: The CPU architecture of the image (e.g., x86_64, aarch64).
- **Namespace**: The namespace of the image within the registry.
- **Base Image Name**: The base name of the image, with alias tags for easier identification.
- **Version**: The version tag of the image.
- **Tags**: Detailed tags associated with the image, displayed as double tags with aliases.
- **Image Status**: The image's lifecycle status — `ALIVE`, `DELETED`, `PURGING`, or `PURGE_ERROR`.
- **Type**: The image's type — `COMPUTE`, `SERVICE`, or `SYSTEM`.
- **Local**: Whether the image comes from an agent's local Docker daemon instead of a registry.
- **Size**: The image size, shown in binary units.
- **Aliases**: The aliases registered for the image.
- **Supported Accelerators**: The accelerator types the image can run on.

You can select multiple uninstalled images and click the **Install Image** button to install them in
bulk. Installing an image enqueues a short-lived session that pulls the image, so the dialog asks
where that session runs:

- **Install Session Project**: The project the install session runs in. The session is created in this
  project as your own session, so only projects you belong to are listed.
- **Target Resource Group**: The resource group the image is pulled into. Only resource groups
  accessible from the selected project are listed.

Both fields are required, and the dialog's own button — which reads **Install** — stays disabled until
you have chosen a project and a resource group. Images in your selection that are already installed
are excluded from the request.

![=520px](../images/image_install_modal.webp)

Superadmins can register specific images without rescanning a whole registry. Click **Import Image**
to open the **Import Image from Registry** dialog, enter one full image reference per line — tag
included — under **Image references**, choose the **Architecture** to look up, review the
**Images to import** list, and click **Import Image**. An NVIDIA NGC catalog container URL can be
pasted in place of a reference.

![=720px](../images/import_image_modal.webp)

Superadmins can also refresh a single image's metadata from its registry with the **Rescan** action
in the image's row.

You can change the minimum resource requirements for each image by clicking the
**Edit** (pencil) action in the **Control** column, which opens the
**Edit Minimum Image Resource Limit** dialog. Each image has hardware and resource
requirements for minimal operation. (For example, for GPU-only images, there
must be a minimum allocated GPU.) The default value for the minimum resource
amount is provided as embedded in the image's metadata. A request to create a
compute session with fewer resources than the image's minimum is refused.

![=640px](../images/update_image_resource_setting.webp)

:::note
The minimum resource requirements included in the image metadata are values
that have been tested and determined, so unless you have a clear reason to
change the minimum resource amounts, it is recommended to keep the default values.
:::

Additionally, you can add or modify the supported apps for each image by clicking the `Apps` icon located in the **Control** column.
Once you click the icon, the name of the app and its corresponding port number will be displayed accordingly.

![=800px](../images/manage_app_dialog.webp)

In this interface, you can add supported custom applications by clicking the **Add app** button. To delete an application, click the **Remove** button on the row.

:::note
App and port changes apply to newly created sessions only. Sessions that are already running are not affected.
:::

<a id="manage-docker-registry"></a>

## Manage docker registry

You can click on the Registries tab in Environments page to see the information
of the docker registry that are currently connected. `cr.backend.ai` is
registered by default, and it is a registry provided by Harbor.

:::note
In the offline environment, the default registry is not accessible, so
click the **Delete** (trash can) action in its **Registry Name** column and type the
confirmation text to delete it.
:::

Click the **Rescan Images** action in the **Registry Name** column to update image metadata for Backend.AI from
the connected registry. Image information which does not have labels for
Backend.AI among the images stored in the registry is not updated.

![](../images/image_registries_page.webp)

You can add your own private docker registry by clicking the **Add Registry**
button. The registry creation dialog contains the following fields:

- **Registry Name**: A unique name for the registry (up to 50 characters). Must match the prefix used in image names stored in the registry.
- **Registry URL**: The URL of the registry. A scheme such as `http://` or `https://` must be explicitly included.
- **Username**: Optional. Fill in if you have separate authentication settings in the registry.
- **Password**: Optional. When editing an existing registry, check the "Change Password" checkbox to modify it.
- **Registry Type**: Select the type of registry. Supported types include: `docker`, `harbor`, `harbor2`, `github`, `gitlab`, `ecr`, and `ecr-public`.
- **Project Name**: The project or namespace in the registry (required). Use the full path including namespace and project name for GitLab registries.
- **Extra Information**: A JSON string for additional configuration needed for each registry type.
- **SSL Verification**: Toggles whether Backend.AI verifies the registry's SSL certificate when connecting. **Enabled by default**, which is the recommended setting for any registry reachable over the public internet. Disable this only for a registry served with a self-signed certificate inside a trusted internal environment where you have already verified the network path; turning it off makes the connection vulnerable to man-in-the-middle attacks.
- **Allowed Projects**: Select the projects allowed to use the registry. Registries that came with the
  installation, such as `cr.backend.ai`, are open to every project, and choosing projects here does not
  limit them. The same is true of global registries, which were added before 26.10 or through the API.

![=520px](../images/container_registry_editor_modal.webp)




### GitLab container registry configuration

When adding a GitLab container registry, you must specify the `api_endpoint`
in the Extra Information field. This is required because GitLab uses separate
endpoints for the container registry and the GitLab API.

For **GitLab.com (public instance)**:

- Registry URL: `https://registry.gitlab.com`
- Extra Information: `{"api_endpoint": "https://gitlab.com"}`

For **self-hosted (on-premise) GitLab**:

- Registry URL: Your GitLab registry URL (e.g., `https://registry.example.com`)
- Extra Information: `{"api_endpoint": "https://gitlab.example.com"}`

:::note
The `api_endpoint` should point to your GitLab instance URL, not the registry URL.
:::

Additional configuration notes:

- **Project path format**: When specifying the project, use the full path including
  namespace and project name (e.g., `namespace/project-name`). Both components
  are required for the registry to function correctly.

- **Access token permissions**: The access token used for the registry must have
  both `read_registry` and `read_api` scopes. The `read_api` scope is
  required for Backend.AI to query the GitLab API for image metadata during
  rescan operations.

You can also change the settings of an existing registry, except the
Registry Name, from the **Edit Registry** dialog.

After creating a registry and updating the image metadata, users still cannot
use the images immediately. You must enable the registry by toggling the
Enabled switch in the registry list to allow users to access images from
the registry. Also select the projects in **Allowed Projects**: a new registry
with no project selected cannot be used by any project.

<a id="manage-resource-preset"></a>

## Manage resource preset

The following predefined resource presets are displayed in the Resource
allocation panel when creating a compute session. Superadmin can manage these
resource presets.

![](../images/resource_presets_in_resource_monitor.webp)

Go to the Resource Presets tab on the Environments page. You can check the list
of currently defined resource presets.

![](../images/resource_preset_list.webp)

You can set resources such as CPU, RAM, fGPU, etc. to be provided by the
resource preset by clicking the **Edit** (pencil) action in the Name column.
The **Create Resource Preset** / **Edit Resource Preset** modal shows fields of the resources currently
available. Depending on your server's settings, certain resources may not be visible.
After setting the resources with the desired values, click **Save** and check if the corresponding preset is displayed
when creating a compute session. If available resources are less
than the amount of resources defined in the preset, the preset is listed but
cannot be selected.

The resource preset dialog includes:

- **Preset Name**: A name for the preset, unique within its resource group (only alphanumeric characters, periods, hyphens, and underscores allowed).
- **Resource Group**: Associate the preset with a specific resource group. This field is optional — leave it empty (or clear it) to keep the preset global, so it applies regardless of the resource group.
- **Resource Preset**: Dynamic fields for each available resource type (CPU, Memory, GPU, etc.). Memory fields support dynamic unit input (`MiB`, `GiB`, `TiB`, `PiB`).
- **Shared Memory**: The amount of shared memory allocated for the preset. This value must be less than the **Memory** value.

![=520px](../images/modify_resource_preset_dialog.webp)

You can also create a resource preset by clicking the **Create Preset** button in the
right top of the Resource Presets tab. Resource preset names must be unique within a resource group. If you enter a name that already exists there, the server rejects the request
when you click **Create** and an error message is displayed.

![=520px](../images/create_resource_preset_dialog.webp)

<a id="manage-agent-nodes"></a>

## Manage agent nodes

Superadmins can view the list of agent nodes, currently connected to
Backend.AI, by visiting the Resources page. You can check agent node's IP,
connecting time, actual resources currently in use, etc. From the agent's detail
drawer you can also change its schedulable status and control the agent service itself.

<a id="query-agent-nodes"></a>

#### Query agent nodes

![](../images/agent_list.webp)

Use the **Connected** / **Inactive** selector to switch between agents that are currently connected and
agents that are not. The Inactive list covers terminated, lost, and restarting agents, each marked with
its status.

![](../images/inactive_agent_list.webp)

You can narrow the list with the property filter, which supports **ID**, **Endpoint**, and
**Schedulable**.

Click an agent's ID to open the **Agent Info** drawer, which shows the exact resource usage for that
node. The drawer has two tabs: **Resources**, which breaks the usage down per resource slot, and
**Sessions**, which lists the compute sessions assigned to this agent so you can see what is running on
the node before stopping or restarting it. On the **Sessions** tab, use the **Running** / **Finished**
selector to switch between sessions that still occupy the node's resources and sessions that have
already finished, and click a session name to show that session's details.

![=800px](../images/detailed_agent_node_usage_information.webp)

When the experimental **Session resource grid view** feature is enabled in User Settings (refer to the
[Experimental features](#experimental-features) section), the **Sessions** tab also shows a **View
mode** control next to the refresh button that switches between **Table** and **Grid**. The grid
replaces the session table with one cell per session on this agent, colored by that session's live
resource utilization, and follows the current **Running** / **Finished** selection. For a description
of the grid's own controls, refer to the [Session List View](#session-list-view-and-refresh) section.

![=800px](../images/agent_info_sessions_view_mode.webp)

<a id="control-agent-service"></a>

#### Start, stop, or restart an agent

The Agent Info drawer holds a group of action buttons for the agent service itself:

- **Start Agent**: Brings the agent service back up. Available only while the agent is not `ALIVE`.
- **Stop Agent**: Shuts the agent service down. Available only while the agent is `ALIVE`.
- **Restart Agent**: Restarts the agent service.

![=800px](../images/agent_watcher_actions.webp)

Each action opens a confirmation dialog that names the affected agent and warns that running sessions on
this agent may be affected. Confirm to send the request; a message reports that the start, stop, or
restart has been requested, and the agent's status is re-read afterwards.

:::warning
These actions act on the agent service on the node, not on a single session. Stopping or restarting an
agent affects every compute session currently running on it. Make sure the node is drained — or that you
accept the impact — before confirming.
:::

   The request is relayed to the agent's watcher daemon. If the watcher is unreachable, or the node is
   not managed in a way that allows the operation, the WebUI reports the failure returned by the agent
   instead of the success message.

<a id="set-schedulable-status-of-agent-nodes"></a>

#### Set schedulable status of agent nodes

You may want to prevent new compute sessions from being scheduled to an Agent
service without stopping it. In this case, you can disable the Schedulable
status of the Agent from the **Settings** button in the Agent Info drawer. Then, you can block the
creation of a new session while preserving the existing sessions on the Agent.

The **Settings** button opens the **Agent Settings** dialog. In the same dialog, you can also move the agent
to another resource group by changing the **Resource Group** field.

![](../images/agent_settings.webp)

<a id="manage-resource-group"></a>

## Manage resource group

Agents can be grouped into units called resource groups. For example,
let's say there are 3 agents with V100 GPUs and 2 agents with P100 GPUs. You
want to expose two types of GPUs to users separately, then you can group three
V100 agents into one resource group, and the remaining two P100 agents into
another resource group.

To change the resource group of an agent, see
[Set schedulable status of agent nodes](#set-schedulable-status-of-agent-nodes). You can manage the
resource groups themselves in the Resource Group tab of the Resource page.

![](../images/resource_group_page.webp)

The **Active** and **Inactive** buttons above the list choose which resource groups are listed, and the
property filter next to them narrows the list by **Name**, **Description**, **Public**, or **Default**.
On managers that do not support combined filter conditions, only one condition can be applied at a time.

The **Default** column marks the default resource group. At most one resource group carries the marker,
and an agent that registers without a resolvable resource group name falls back to it.

Each resource group's key-value labels appear in the **Labels** column. Use the row's **Edit labels**
action to change them, or select several resource groups and click **Add labels** to label them in bulk.

<a id="scheduling-methods"></a>

Click a resource group's name to open its [detail drawer](#resource-group-detail-drawer), then use the
**Edit Resource Group** action there to open the edit dialog. In the **Scheduler** field, you can choose
the scheduling method for creating a compute session. Currently, there are four types: `FIFO`, `LIFO`,
`DRF`, and `Fair Share`. `FIFO` and `LIFO` are scheduling methods creating the first- or the
last-enqueued compute session in the job queue. `DRF` stands for Dominant Resource
Fairness, and it aims to provide resources as fair as possible for each user.
`Fair Share` allocates compute resources based on historical usage patterns. For
more details, refer to the [Fair Share Scheduler](#fair-share-scheduler) section.
You can deactivate a resource group by turning off **Active**. Click **Save** to apply your changes.

![=520px](../images/modify_resource_group.webp)


The resource group edit dialog contains the following additional fields:

- **Allowed session types**: Since users can choose the type of session, the resource group can allow certain types. You should allow at least one session type. The allowed session types are Interactive, Batch, Inference, and System.
- **App Proxy Server Address**: Sets the App Proxy address for the resource group's Agents to use. If you set a URL in this field, App Proxy will relay the traffic of an app like Jupyter directly to the compute session via Agent bypassing Manager.
- **SFTP Storage Proxies**: The storage proxies used when users in this resource group transfer files to
  their folders over SFTP. The field is available to superadmins and is pre-filled with the proxies that
  currently serve this resource group. Saving synchronizes only this group's membership — it is added to
  the proxies you selected and removed from the ones you cleared, and every other resource group on those
  proxies is left untouched. When no proxy is selected for a group, that group is not restricted to a
  particular proxy.
- **Active**: Toggle the active status of the resource group.
- **Public**: When disabled, the resource group is reserved for system sessions such as SFTP uploads.
  It is hidden from regular users' resource group lists and regular session creation in it is rejected,
  but it stays visible to administrators. Enabling it does not widen access by itself — which domains,
  projects, and keypairs can use the resource group is decided by their respective association
  settings.
- **Pending Timeout**:
  A compute session will be canceled if it stays `PENDING` status for longer
  than the Pending Timeout. When you wish to prevent a session from remaining
  PENDING indefinitely, set this time. Set this value to zero (0) if you do not
  want to apply the pending timeout feature.
- **Retries to skip pending session**:
  The server keeps this number but does not use it. To limit how often a waiting session is tried
  before its priority is lowered, set the maximum retry count in **Default Session Options** >
  **Handler Options**.

You can create a new resource group by clicking the **Create Resource Group** button.
Likewise other creating options, you cannot create a resource group with the name
that already exists, since name is the key value.

![=520px](../images/create_resource_group.webp)

<a id="resource-group-detail-drawer"></a>

### Resource group detail drawer

The detail drawer shows a resource group's settings at a glance and is where you edit them.

![=800px](../images/resource_group_detail_drawer.webp)

The **Default Session Options** and **Default Deployment Options** tabs hold the defaults applied to sessions
and deployments created in this resource group when the session or deployment does not set the value itself.
Each section has its own edit action:

- **Session Execution Options**: The image, resources, and start-up settings a session gets by default,
  including the bootstrap script.
- **Scheduler Options**: Priority, preemptible, failure policy, and agent selection policy.
- **Handler Options**: The default timeout and maximum retry count, with per-handler overrides.

The **Default Deployment Options** tab holds **Handler Options** only.

<a id="bulk-edit-resource-groups"></a>

### Edit several resource groups at once

Settings that apply the same way to a set of resource groups can be changed in one pass:

1. Select the resource groups with the row checkboxes. (The checkboxes are available to superadmins.)
2. A selection count appears in the toolbar. Click the **Bulk Edit** (pencil) button next to it.
3. The **Bulk Edit Resource Groups** dialog opens.

![=520px](../images/bulk_edit_resource_groups_modal.webp)

An alert at the top of the dialog lists every resource group that will be changed. Below it sits the
**SFTP Storage Proxies** field, pre-filled with the union of the proxies that already serve any of the
selected groups.

- Selecting a proxy puts **every** selected resource group on that proxy.
- Clearing a proxy removes the selected resource groups from it. Because this takes SFTP access away, the
  dialog asks you to confirm before the change is applied, naming the proxies involved.

Resource groups you did not select keep their existing proxy assignments in either case.

<a id="storages"></a>

## Storages

On the Storages tab, you can see what kind of mount volumes (usually NFS) exist.
Backend.AI provides per-user/per-project quota setting on storage that supports quota management.
By using this feature, admin can easily manage and monitor the exact amount of storage usage for each user and project based folder.

![](../images/storage_list.webp)

To manage a storage host, click the storage host name in the Storages list. This opens the **Storage Host
Detail Drawer**, where capacity (quota) and folder permissions are configured.

<a id="storage-host-detail-drawer"></a>

#### Storage host detail drawer

The Storage Host Detail Drawer is the single place to inspect and manage a
storage host. You can open it by clicking the host name in the Storages list. The
top displays basic information about the host, while the bottom provides tabs for
configuring folder permissions and capacity (quota).

![](../images/storage_host_detail_drawer.webp)

The drawer contains the following tabs:

- **Project Folder Permissions**: View and manage which domains and projects can
  access the host's project folders. See the [Project Folder Permissions](#project-folder-permission) section below.
- **User Folder Permissions**: View and manage the permissions that apply to user
  folders on the host. They come from the keypair resource policy linked
  to a user's main access key, and from what the domain and the project allow.
- **Capacity**: Configure per-user and per-project storage quotas. For a storage host that does not
  support quotas, this tab only shows a message that says so.

<a id="project-folder-permission"></a>

#### Project folder permissions

The **Project Folder Permissions** tab of the [Storage Host Detail Drawer](#storage-host-detail-drawer) lets administrators view and manage the permissions of the project folders created on the selected storage host.

![](../images/project_folder_permission_tab.webp)
<!-- TODO: Capture screenshot of project_folder_permission_tab.webp — Project Folder Permissions tab with the tri-state effective-permission indicators -->

Project folder permissions consist of permissions for the current domain and permissions for the projects under that domain.

In the Backend.AI structure, a project belongs under a specific domain. Project folders get the permissions of the domain and those of the project together, so a permission that the domain grants cannot be taken away in the project. To take a permission away, remove it everywhere it is granted.

To change the permissions of one domain, project, or keypair resource policy, click the **Edit Permissions** action in its row. The modal opens with the current permissions selected.

In the Projects table, you can also edit several projects at once: select them with the row checkboxes and click **Edit Permissions**. When more than one project is selected, the modal opens with all permissions selected, and saving overwrites the permissions of every selected project with exactly the set you choose.

<a id="user-folder-permission"></a>

#### User folder permissions

User folder permissions are the permissions configured in the keypair resource policy. A permission that the domain or the project allows on the host still applies after you remove it from the policy. To take a permission away, remove it everywhere it is granted: in the keypair resource policy of the user's main access key, in the domain, and in the user's projects.

To narrow the list
to one person, add a **User** condition in the filter bar above the table: the value is a searchable
dropdown of user accounts rather than a free-text box, so you pick the account instead of typing an
address. Only the keypair resource policies assigned to that user's keypairs are then shown, and the
resulting filter tag displays the user's email address. The **Assigned Keypairs** column then lists the
user's keypairs that use each policy, with the main access key marked at the top. Picking another user replaces the existing
condition instead of adding a second one.

![](../images/user_folder_permission_tab.webp)
<!-- TODO: Capture screenshot of user_folder_permission_tab.webp — User Folder Permissions tab with the user selector and the Assigned Keypair column. -->

<a id="quota-settings"></a>

#### Quota settings

Please note that quota setting is only available in storage that provides quota setting
(e.g. XFS, CephFS, NetApp, VAST, etc.). The usage of the storage host is shown at the top
of the drawer, whether or not the host supports quotas.

<a id="set-user-quota"></a>

#### Set user quota

In Backend.AI, there are two types of vfolders created by user and admin(project). In this section,
we would like to show how to check current quota setting per-user and how to configure it.
First, on the **Capacity** tab, select `For User`. Then, select user you desire to
check and edit the quota. You can see the quota id that corresponds to user's id and the configuration already set
in the table, if you already set the quota.

![](../images/per_user_quota.webp)
<!-- TODO: Re-capture per_user_quota.webp — needs update. -->

Click the Edit button in the Quota Scope ID column to open the modal for configuring the quota.

![](../images/quota_settings_panel.webp)
<!-- TODO: Re-capture quota_settings_panel.webp — needs update. -->

<a id="set-project-quota"></a>

#### Set project quota

Setting a quota on project-folder is similar to setting a user quota. The only difference is that you select `For Project` on the **Capacity** tab and then select the project, as in
the picture below. The rest are the same.

![](../images/per_project_quota.webp)
<!-- TODO: Re-capture per_project_quota.webp — needs update. -->

<a id="unset-quota"></a>

#### Unset quota

You can also unset the quota. Click the `Unset` button in the Quota Scope ID column and confirm. The quota
setting is deleted, and nothing limits the space of the user or project on this storage host any more.
**Max Folder Size** does not come back by itself, and some storage, such as WEKA, does not accept a new quota
afterwards. If a limit is still needed, change the quota with `Edit` instead.

On XFS and NetApp storage, a quota cannot be unset and an error appears. The same happens on Dell EMC OneFS
when the user or project already has a folder. Set a larger quota instead. On Hammerspace storage, `Edit` and
`Unset` change nothing, although no error appears.

![](../images/unset_quota.webp)
<!-- TODO: Re-capture unset_quota.webp — needs update. -->

:::note
The **Max Folder Size** of the [user resource policy](#user-resource-policy) or the
[project resource policy](#project-resource-policy) becomes the quota when the first folder of the user or
project is created on a storage host. A later change of the policy does not change that quota. Set the quota
here instead.

If the first folder is made by cloning another folder, no quota is set, although the table can show
**Max Folder Size** as the limit. Set the quota here. If an error appears, set the limit on the storage itself.
:::

The folders created in **My Project** use the quota of the user's personal project. To set it, select
`For Project` and then the personal project of the user. The folders that users created for themselves
before version 26.10, and the folders created without choosing a project, use the quota under `For User`.
They are also listed in **My Project**. Their **Quota Scope ID**, a column that is hidden at first on the
**Data** page, starts with `user`.

<a id="system-settings"></a>

## System settings

Select **System Settings** from the admin sidebar menu to manage how the WebUI behaves for everyone in the current domain. The page has two tabs: **System Settings** and **Configurations**.

On the **System Settings** tab, superadmins set the options the WebUI offers to every user in
the domain, such as the available sign-in options, session creation options, and sidebar menus.
A value you change is saved right away and applies to every user; **Reset** deletes every value
saved for the domain, returning each setting to its default. **JSON Config** shows the current
settings as JSON, and can export them to a file or import one.

![](../images/system_settings_page.webp)

On the **Configurations** tab, you can see main settings of Backend.AI server.
Currently, it provides several controls which can change and list settings.

You can change image auto install and update rule by selecting one option from
`Digest`, `Tag`, `None`. `Digest` is kind of checksum for the image which
verifies integrity of the image and also enhances efficiency in downloading images
by reusing duplicated layers. `Tag` is only for developing option since it does not
guarantee the Integrity of the image.

:::note
Don't change rule selection unless you completely understand the meaning of each rule.
:::

![](../images/system_setting_about_image.webp)

The **Configurations** tab also displays the status of plugins and enterprise features:

**Plugins:**

- **Open Source CUDA GPU support**: Status of CUDA GPU support.
- **ROCm GPU support**: Status of ROCm GPU support.

**Enterprise Features:**

- **Fractional GPU**: Fractional GPU (fGPU) virtualization for sharing GPUs across sessions.

Backend.AI supports a wide range of AI accelerators across multiple vendors:

- **NVIDIA**
  - Spark (GB10)
  - Blackwell (B300, B200, RTX PRO 6000, etc.)
  - Hopper (H200, H100 NVL, etc.)
  - Grace Superchip (GB300, GB200, GH200, etc.)
  - Turing (Titan RTX, RTX 8000, T4)
  - Ampere (A100, A40, A10, etc.)
  - Ada Lovelace (L40S, L4)
  - Jetson (TX, Xavier, Orin, Thor, etc.)
- **Intel**
  - Gaudi 3
  - Gaudi 2
  - Gaudi 1
  - Arc
- **AMD**
  - Instinct MI Series (including MI300X)
  - MI300A
  - MI250
- **Rebellions**
  - ATOM Max
  - ATOM+
  - REBEL
- **FuriosaAI**
  - RNGD
- **Tenstorrent**
  - Wormhole n150s
  - Wormhole n300s
- **Google**
  - TPU v7 (Ironwood)
  - Coral TPU v5p
  - Coral TPU v5e
  - TPU v4
- **Graphcore**
  - C600 IPU
  - Bow IPU
- **HyperAccel**
  - LPU
- **Groq**
  - LPU
- **Cerebras**
  - WSE-3

![](../images/system_setting_about_scaling_plugins.webp)

The **SSO Providers** section configures the manager's SSO plugins. Click **Config** on
**OpenID Connect** to set up sign-in through an OpenID Connect identity provider such as
Keycloak, Microsoft Entra ID, or Okta: the provider's discovery URL or its individual
endpoints, the client credentials, the WebUI address users return to after signing in, the
token signing secret, and a provider group mapping that assigns signed-in users to a domain
and project. The sign-in buttons shown on the login page are set separately on the
**System Settings** tab.

![](../images/openid_connect_setting_modal.webp)

When a user launches a multi-node cluster session, Backend.AI will dynamically create an overlay network to support
private inter-node communication. Admins can set the value of the Maximum
Transmission Unit (MTU) for the overlay network, if it is certain that the value
will enhance the network speed.

![=360px](../images/overlay_network_setting_dialog.webp)

:::note
For more information about Backend.AI Cluster session, please refer to
[Backend.AI Cluster Compute Session](#backendai-cluster-compute-session) section.
:::

You can edit the configuration per job scheduler by clicking the Scheduler's config button.
The values in the scheduler setting are the defaults to use when there is no scheduler
setting in each [resource group](#scheduling-methods). If there is a resource
group-specific setting, this value will be ignored.

Currently supported scheduling methods include `FIFO`, `LIFO`, `DRF`, and `Fair Share`.
Each method of scheduling is exactly the same as the [scheduling methods](#scheduling-methods) above.
Scheduler options include session creation retries. The server keeps this number but does not
use it to decide when a session is tried again. The number that counts is set in
**Default Session Options** > **Handler Options** of the resource group. After that many failed tries, a waiting
session gets a lower priority, so that it does not block the others. Currently, changes are
only possible when the scheduler is FIFO.

![=360px](../images/system_setting_dialog_scheduler_settings.webp)

:::note
System settings are default settings. If resource group has certain value,
then it overrides configured value in system settings.
:::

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

<a id="system-announcement"></a>

### System announcement

Superadmins can publish a short message that every user in the current domain sees as a banner at the top of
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

- **Message**: A Markdown editor with a formatting toolbar. The toolbar provides Heading (H1–H3), Bold,
  Italic, Strikethrough, Quote, Code, Link, Image, Bullet List, and Numbered List. Each button applies
  to the current selection, or inserts a placeholder you can type over.
- **Preview**: A live rendering of the message exactly as users will see it, updated as you type.

The footer holds four actions:

- **Publish**: Saves the announcement and makes the banner visible to every user in the current domain.
- **Save as Draft**: An option in the **Publish** menu. It saves the announcement without showing it to
  users, and the dialog marks a saved draft as a **Draft**.
- **Cancel**: Closes the dialog without saving.
- **Delete**: Removes the published announcement so the banner disappears for everyone. A confirmation
  dialog appears first.

<a id="data-retention"></a>

### Data retention

Superadmins can control how long Backend.AI keeps each target's data on the **Data Retention Policy** tab of
the Maintenance page. Only targets with an enabled policy have data past its retention period cleaned up.
The policy targets are Logs, Login History, Reconcile History, Roles & Invitations, Deployments, Sessions,
Usage Records, Usage Buckets, and **PROJECTS**.

![](../images/admin_data_retention_policy_list.webp)

- **Edit**: The list already has a policy for each target, and it is turned off at first. To start cleaning
  up a target, click **Edit** in its row, set a retention period of at least 1 day, and turn on **Enabled**.
- **Create Policy**: Needed only for a target whose policy was deleted, because each target can have only one
  policy. Click **Create Policy**, choose a **Policy Target**, and enter a retention period. **Enabled** is
  already on for a new policy, so turn it off if nothing may be deleted yet. **PROJECTS** cannot be chosen
  there, so turn that policy off instead of deleting it.
- **Delete**: Use the delete action in the row.

:::danger
If you turn on the **PROJECTS** policy, the personal projects of
purged users are deleted when the retention period is over. Every folder of such a project is deleted with
it, including the files. This also covers the shared folders that an administrator took over when the user
was purged. The sessions and deployments created in that project are deleted too. This cannot be undone.

The retention period is counted from the day the user was purged, or from the upgrade to 26.10 if the user was
purged before it. If the period is already over, the project is deleted soon after you turn on the policy.

While sessions of such a project are running, it is not deleted. It is deleted after they have ended. Copy the
files you still need to a folder in another project before you turn on the policy.
:::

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
- **Delete**: Use the delete action in the row. The target then falls back to the Default policy. If you delete the Default policy itself, targets without their own policy store client IP addresses as observed.

<a id="detailed-information"></a>

## Detailed information

The Information page shows the details of the Backend.AI installation:

- **Core**: The Manager version and the API version.
- **Security**: Whether the connection uses SSL.
- **Component**: The components that Backend.AI uses: Docker, PostgreSQL, ETCD, and Redis.
- **License**: Whether the license is valid, with its type, licensee, key, and expiration date.

:::note
This page is only for showing current information.
:::

![](../images/information_page.webp)

<a id="manage-projects"></a>

## Manage projects

Superadmins can view every project in the cluster on the Projects page and create, edit, deactivate,
activate, and purge them. Each row also carries a shortcut for granting Project Admin authority.

The list excludes personal projects by default; remove the pre-applied **Type** filter to include them.
The personal project of a user cannot be deactivated or purged here.

![](../images/projects_page.webp)

The **Active** and **Inactive** buttons above the list choose which projects are listed, and the property
filter next to them narrows the list by **Name**, **Resource Policy**, **Project ID**,
**Created At**, or **Modified At**. **Project ID** must be a full UUID, and **Created At** and
**Modified At** take a date and time.

The **Modified At** and **Status** columns are hidden by default and can be shown using the
column-settings gear button (⚙) below the table, next to the pagination controls. **Status** shows whether a project is
**Active** or **Inactive**. Your column choices are persisted per browser across sessions.

<a id="set-project-admin"></a>

### Set project admins

Instead of locating the project's role on the RBAC Management page, you can manage a project's
administrators directly from the project list.

1. Locate the project in the Projects list.
2. Click the **Set Project Admin** (shield) action in the row. The action is unavailable for Model Store
   projects.
3. The **Set Project Admin** dialog opens.

![=600px](../images/set_project_admin_modal.webp)

The dialog contains:

- An information alert explaining that granting project admin permission automatically adds the project
  to the user's allowed project list, so the user can access the project afterwards.
- A **Search and select users** field where you can pick one or more accounts, followed by an **Add**
  button that grants them project admin permission.
- A table of the users who currently hold the permission, showing each user's email and ID, with a
  **Revoke admin permission** action at the end of the row.

The dialog stays open after each change, so you can grant and revoke several people in one sitting. If
only part of a batch succeeds, the failures are reported per user.

:::warning
Revoking project admin permission does **not** remove the project from the user's allowed project list.
To take away access to the project as well, remove it from that list manually — see
[Browse and manage users](#create-and-update-users).
:::

For the full role and permission model behind this shortcut, and for the equivalent flow on the RBAC
Management page, refer to the [Grant Project Admin authority](#grant-project-admin) section.

## RBAC management

RBAC (Role-Based Access Control) Management allows superadmins to define roles with fine-grained permissions and assign them to users. You can control which actions specific users are allowed to perform on various resources throughout the Backend.AI system.

For detailed information about managing roles, permissions, and user assignments, refer to the dedicated [RBAC Management](#rbac-management) page.


<a id="diagnostics"></a>

## Diagnostics

Superadmins can open the **Diagnostics** page from the admin sidebar to run a set of automated health checks on the WebUI deployment. The page evaluates the browser-to-server configuration and reports any misconfiguration, so that connectivity or security problems can be identified before they affect users.

![](../images/diagnostics_page.webp)

The toolbar at the top of the page provides the following controls:

- **Show only failed items**: A toggle that hides every passing check so that only the sections containing warnings or errors remain visible.
- `Re-run Diagnostics`: Re-evaluates every check and refreshes the results.
- `Export CSV`: Available from the actions dropdown menu, this exports all diagnostic results to a CSV file named `diagnostics-YYYY-MM-DD.csv`.

:::tip
Exported CSV files include a UTF-8 BOM at the start of the file, so Microsoft Excel on non-UTF-8 systems (for example, Korean Windows using CP949) correctly recognizes the encoding and displays multi-byte characters without garbling.
:::

The diagnostics are organized into the following collapsible sections, each showing the result of its individual checks with a pass, warning, or critical severity:

- **Content Security Policy**: Verifies the Content Security Policy headers (such as `connect-src`, `frame-src`, `script-src`, and `style-src`) so that the application can reach the resources it needs.
- **Storage Proxy**: Checks the storage volume list together with the storage proxy's reachability and usage metrics.
- **Endpoint Connectivity**: Validates that the API endpoint is reachable and that a connection can be established.
- **Web Server Configuration**: Validates the web server settings — the values in **System Settings** and the remaining `config.toml` entries — including URL formatting, SSL/protocol consistency, and connection mode.
- **App Config**: Checks that the app config entries registered on the server match what the WebUI expects. **Repair App Config** registers the missing entries, corrects wrong ranks, and purges unexpected entries together with the settings saved under them.

When **Show only failed items** is enabled and every check passes, the page does not go blank: it shows a
placeholder reading `No failed items. All diagnostics passed.`, so a clean result is unmistakable.

![](../images/diagnostics_empty_state.webp)

:::tip
When troubleshooting a connection problem, enable **Show only failed items** and click `Re-run Diagnostics` first — it surfaces just the checks that need attention.
:::

<a id="branding"></a>

## Branding

The **Branding** page lets superadmins customize the visual identity of the WebUI — colors, logos, and fonts — to match an organization's corporate identity. It is available from the admin sidebar.

![](../images/branding_page.webp)

Your edits on this page are a draft: use `Preview` to check them, then click `Apply` to save the theme and apply it to every user in the domain.

The toolbar provides:

- `Apply`: Saves the current settings as the theme.
- `Preview`: Opens a new window that previews the current theme changes.
- `JSON Config`: Opens a modal where the theme configuration can be edited directly as JSON and exported. An imported file is loaded into the draft, which you then save with `Apply`.
- A reset control that returns all branding settings to the theme that is applied now.
- A search bar to filter the settings.

The settings are divided into the following groups:

- **Theme**: Color pickers for the primary, header background, link, info, error, and success colors. Each color can be set independently for light and dark mode and reset individually.
- **Logo CI**: Upload the main sidebar logo for light and dark mode, along with the collapsed-sidebar logo, and configure their display sizes.
- **Detail Logo CI**: Upload the logos shown on the login page and in the About modal, for both light and dark mode, with configurable sizes.
- **Font**: Select the font family used throughout the interface.
