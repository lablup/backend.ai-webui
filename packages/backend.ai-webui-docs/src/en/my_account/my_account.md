---
navTitle: Account and Security
---

# Account and Security

<a id="my-account"></a>

## My account

If you click `My Account`, the My Account Information dialog appears.

![](../images/my_account_information.webp)

Each item has the following meaning. Enter the desired value and click the
`Update` button to update your information.

- **Full Name**: User's name (up to 64 characters).
- **Original password**: Your current password. Required when you enter a new
  password.
- **New Password**: New password (8 characters or more containing at least 1
  alphabet, number, and symbol). Click the eye icon to reveal the input.
- **New password (again)**: Re-enter the new password for confirmation.
- **Allowed client IPs**: Restrict login access to specific IP addresses or CIDR
  ranges. Enter one or more IP addresses or CIDR notations (e.g.,
  `10.20.30.40`, `10.20.30.0/24`). Below the field, your current client IP
  address is displayed with a copy button for convenience. If the configured
  list does not include your current IP, a warning is shown.
- **2FA Enabled**: Enable or disable two-factor authentication. When enabled,
  you must enter an OTP code at login.

If you entered a new password, a confirmation dialog appears when you click the
`Update` button. After you confirm, your password is changed and you are logged
out. Log in again with the new password.

:::note
Depending on the plugin settings, the `2FA Enabled` field might not be visible.
In that case, please contact the administrator of your system.
:::

<a id="2fa-setup"></a>

## 2FA setup

If you activate the `2FA Enabled` switch, the following dialog appears.

![=520px](../images/2fa_setup.webp)

Turn on the 2FA application you use and scan the QR code or manually enter the verification
code. There are many 2FA-enabled applications, such as Google Authenticator, 2STP, 1Password,
and Bitwarden.

Then enter the 6-digit code from the item added to your 2FA application into the dialog above.
2FA is activated when you press the `OK` button.

When you log in later, if you enter an email and password, an additional field appears asking
for the OTP code.

![](../images/ask_otp_when_login.webp)

To log in, you must open the 2FA application and enter a 6-digit code in the One-time password field.

![=408px](../images/remove_2fa.webp)

If you want to disable 2FA, turn off the `2FA Enabled` switch and click the confirm button in the
following dialog.

## My keypair information

Every user has at least one keypair. Click the `Config` button to view and
manage your access keys. The secret key is shown only once, right after a
keypair is issued. Remember that only one main access keypair exists.

![](../images/my_keypair_management.webp)

At the top of the dialog, the **Main Access Key** banner shows your current main
access key. Click the copy icon next to it to copy the key to your clipboard.

### Browsing your keypairs

The dialog lists your keypairs in a table. Use the controls above the table to
narrow down what is shown:

- **Active** / **Inactive** toggle: Switch between viewing active keypairs and
  deactivated keypairs.
- **Filter**: Filter the list by **Access Key** or **Resource Policy**.
- **Column sorting**: Sort the table by **Access Key**, **Resource Policy**,
  **Created At**, or **Last Used** by clicking the column header.
- **Pagination**: Move between pages when you have more keypairs than fit on a
  single page.

The table includes the following columns:

- **Access Key**: The keypair's access key. Your main access key is flagged with
  a key icon. Click the copy icon to copy the access key.
- **Controls**: The actions available for each keypair (see below).
- **Resource Policy**: The resource policy applied to the keypair.
- **Created At**: When the keypair was created.
- **Last Used**: When the keypair was last used.
- **Modified At**: When the keypair was last modified. This column is hidden by
  default; you can show it through the table column settings.

### Issuing a new keypair

Click the **Issue New Keypair** button to create a new keypair. After the
keypair is issued, the **Keypair Credential Information** dialog appears, showing
the new credentials one time only.

![=640px](../images/keypair_credential_info.webp)

The dialog reveals the following values, each with a copy button:

- **Access Key**
- **Secret Key**
- **SSH Public Key**

Click **Download CSV** to save the credentials to a file.

:::warning
*"This information cannot be viewed again after closing this window. Please save
it in a safe place."* The secret key is shown only once. Copy it or download the
CSV before you close the dialog — there is no way to retrieve the secret key
afterward.
:::

### Managing active keypairs

For each active keypair, the **Controls** column provides these actions:

- **Set as Main**: Make this keypair your main access key. A confirmation prompt
  appears before the change is applied. The current main access key already in
  use does not show this action.

  ![](../images/keypair_set_as_main_confirm.webp)

- **Deactivate**: Deactivate the keypair so it can no longer be used. A
  confirmation prompt appears before the keypair is deactivated. The main access
  key cannot be deactivated — switch to another key first
  (*"Cannot deactivate the main access key. Switch to another key first."*).

:::note[Re-Login Required]
When the main access key changes (for example, after issuing a new keypair and
setting it as the main one), the WebUI shows a **Re-Login Required**
notification with the message *"The main access key has been changed. Please log
in again to apply the change."* Log out and sign in again so that the new main
access key is applied to your session.
:::

### Managing inactive keypairs

Switch to the **Inactive** view to manage deactivated keypairs. Each inactive
keypair provides these actions:

- **Restore**: Reactivate the keypair so it can be used again. A confirmation
  prompt appears before the keypair is restored.
- **Delete Keypair**: Permanently delete the keypair.

:::danger
Deleting a keypair is **irreversible** — the keypair cannot be recovered once
deleted. To prevent accidental deletion, you must type **Permanently Delete**
into the confirmation field before the delete is allowed.
:::

![=548px](../images/keypair_delete_confirm.webp)

<a id="user-ssh-keypair-management"></a>

## SSH keypair management

When using the WebUI app, you can create SSH/SFTP connections directly to a
compute session. Once you sign up for Backend.AI, a public keypair is
provided. If you click the button on the right of the SSH Keypair Management
section, the following dialog appears. The **Public Key** field shows the SSH
public key currently registered, and you can edit it directly.

![=520px](../images/ssh_keypair_dialog.webp)

:::note
Backend.AI uses SSH keypair based on OpenSSH. On Windows, you may need to convert
this into a PPK key.
:::

To change the key, enter your own SSH public key in the **Public Key** field and
click the `Save` button. When the key is registered successfully, the message
*"SSH Keypair has been successfully registered."* is displayed and the dialog
closes. If the server rejects the key, the dialog stays open and shows the
error message returned by the server, so you can correct the key and save
again.

<a id="login-sessions-tab"></a>

## Login Sessions

The Login Sessions category lists the login sessions currently associated with your
account — one entry for every place where you are signed in to Backend.AI. Use
it to review where your account is in use and to sign out a session you no
longer need.

![](../images/login_sessions_tab.webp)

The table includes the following columns:

- **User**: The email address of the account that owns the login session.
- **Access Key**: The access key the login session authenticates with. Click the
  copy icon to copy it.
- **Created At**: When the login session was created. Click the column header to
  sort by this column.
- **Last Accessed**: When the login session was last used.

### Filtering login sessions

Use the filter above the table to narrow down the list:

- **Access Key**: Shows only the login sessions whose access key contains the
  text you enter.
- **Created At**: Shows only the login sessions created after (or before) the
  date and time you select.

Use the pagination controls below the table to move between pages and to change
how many rows are shown per page.

### Revoking a login session

Each row provides a **Revoke Session** action next to the email address in the
**User** column.

1. Click **Revoke Session** on the row you want to end
2. Check the confirmation prompt, which shows the access key of that login
   session
3. Click **Revoke**

The list reloads and the message *"Login session revoked."* is displayed. If the
login session cannot be revoked, *"Failed to revoke login session."* is shown
instead.

:::warning
Revoking a login session signs it out immediately. If you revoke the login
session you are currently using, you have to log in again.
:::

<a id="login-history-tab"></a>

## Login History

The Login History category shows the login attempts recorded for your account —
successful sign-ins, failed attempts, and login session events such as logout or
expiry. This category is read-only; there are no actions on the rows.

![](../images/login_history_tab.webp)

The table includes the following columns:

- **Result**: The outcome of the login attempt, shown as a color-coded tag. You
  can sort by this column.
- **Domain**: The domain the login attempt was made against.
- **Client IP**: The IP address the login attempt came from, shown exactly as
  the server reports it. Depending on the administrator's client IP masking
  policy the address may be partially masked, or `-` when it was not recorded.
- **Login Time**: When the login attempt was recorded. You can sort by this
  column.
- **Failure Reason**: Additional detail reported for a failed attempt. Shows `-`
  when there is none.

:::note
Result values are shown exactly as the server reports them (for example,
`SUCCESS` or `FAILED_INVALID_CREDENTIALS`) and are not translated.
:::

### Result values

| Result | Color | Meaning |
|--------|-------|---------|
| SUCCESS | Green | The sign-in succeeded |
| FAILED_INVALID_CREDENTIALS | Red | The email address or password was wrong |
| FAILED_USER_INACTIVE | Red | The account is not active |
| FAILED_BLOCKED | Red | The sign-in was blocked |
| FAILED_PASSWORD_EXPIRED | Red | The account password has expired |
| FAILED_REJECTED_BY_HOOK | Red | The sign-in was rejected by a server-side hook |
| FAILED_SESSION_ALREADY_EXISTS | Red | A login session already exists for the account |
| LOGOUT | Gray | The login session was ended by signing out |
| REVOKED_BY_ADMIN | Yellow | An administrator revoked the login session |
| REVOKED_BY_USER | Gray | You revoked the login session yourself |
| EVICTED | Yellow | The server evicted the login session |
| EXPIRED | Gray | The login session expired |

### Filtering login history

Use the filter above the table to narrow down the list:

- **Result**: Shows only the entries with the result you select from the list of
  values above.
- **Login Time**: Shows only the entries recorded after (or before) the date and
  time you select.

Use the pagination controls below the table to move between pages and to change
how many rows are shown per page.
