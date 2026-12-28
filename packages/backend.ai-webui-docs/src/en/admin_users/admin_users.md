---
navTitle: Users
---

# Users

<a id="create-and-update-users"></a>

## Browse and manage users

A user can be created by clicking the `+Create User` button. Note that the password
must be longer or equal to 8 characters and at least 1 alphabet/special
character/number should be included. The maximum length allowed for User Name and Full Name is 64 characters.

If a user with the same email or username already exists, it is not possible to
create a user account. Please try other email and username.

![](../images/create_user_dialog.webp)


After the user is created, the **Keypair for new users** dialog shows the user's access key and secret key.
Click **Download** to save them, and hand them over to the user.

:::warning
The secret key is displayed only once. Copy or download it before you close the dialog.
:::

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

The new tab runs as that user; click **Exit** in its banner to return the tab to your own
account. Your other tabs keep your admin view, and the audit log records that your admin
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
  This field displays a `@` prefix automatically (max 30 characters).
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

The CSV file must use UTF-8 encoding. The first row must be a header row. Header names are matched case-insensitively. You can download a ready-to-use template by clicking **Download CSV Template** inside the dialog.

**Required columns:**

- **email**: The user's email address, used as the login ID.
- **username**: A unique username for the user.

A file that is missing one of these two columns is rejected, and the dialog explains which column is missing.

**Optional columns:**

- **password**: The initial password. The same password rules apply as for single user creation (at least 8 characters with at least 1 alphabet, special character, and number). A password is still required for every account, but it does not have to come from the file — see the note below.
- **full_name**: The user's display name.
- **role**: The user's role (`user`, `admin`, or `superadmin`). Defaults to `user` if omitted.
- **status**: The user's initial status (`active` or `inactive`). Defaults to `active` if omitted.
- **description**: An optional description for the user.
- **need_password_change**: Whether the user must change their password on first login (`true` or `false`). If the file has no such column, the **Password change required** value of the **Defaults** panel applies, which is off by default. An empty cell means `false`.
- **resource_policy**: The name of the resource policy to assign.
- **project**: The name of the project to add the user to.

#### Uploading and reviewing

The left side of the dialog holds a **Defaults** panel. Any value you set there fills in the matching
field for every row that leaves it blank, so you do not have to repeat it in each CSV cell. The panel
covers **Project**, **Resource Policy**, **Password**, **Password change required**, and
**Description**. Fields you leave alone read `No default`.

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

- **Projects**: Assign the selected users to one or more projects.
- **User Status**: Set the accounts to Active, Inactive, Inactive (include keypair), or Before Verification.
- **Resource Policy**: Apply a user resource policy to every selected account.
- **Container UID**, **Container GID**, **Supplementary GID**: Set the numeric IDs assigned to processes inside the container.

When the operation finishes, a message reports how many of the selected users were updated. Any account
that could not be changed is reported separately with its own error.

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

Repeated failed sign-in attempts can block a user from signing in even though
the account is still active. To let the user sign in again, select **Unblock
login** from the more (`...`) menu in the user's row and confirm.

While day-to-day account management relies on deactivation, superadmins can
permanently remove accounts that are already inactive, using the Purge feature
described below.

<a id="purge-inactive-users"></a>

### Purge inactive users

Superadmins can permanently delete (purge) user accounts that have already been
deactivated. Purging is available **only** for users in the **Inactive** tab —
active users must be deactivated first. Unlike deactivation, purging is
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

- **Delete shared virtual folders as well?**: When checked, virtual folders
  shared by the purged users are also deleted. When unchecked, those folders are
  left in place.
- **Delete created deployments as well?**: When checked, deployments created by
  the purged users are deleted as well. When unchecked, ownership of those
  deployments is delegated instead of deleting them.

![=520px](../images/purge_users_modal.webp)

If some of the selected users cannot be permanently deleted, a failure dialog lists each affected
user's email together with the error message, while the remaining users are purged normally.

:::danger
Purging a user is **irreversible**. The user's virtual folders, kernel history,
and related keypairs are also deleted. Make sure you have selected the correct
users before confirming.
:::
