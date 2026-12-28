---
navTitle: Account and Security
---

# Account and Security

Change your name and password, turn on two-factor authentication, and manage your keypairs and your SSH key. Everything here starts from the user menu at the right end of the top bar.

<a id="my-account"></a>

## Change your name, password or allowed addresses

If you fill in **Allowed client IPs**, include the address you use now, which is shown below the field. Otherwise the list is not saved. If your address changes later, you cannot log in, and an administrator has to change the list.

1. In the user menu, click **My Account**. **My Account Information** opens.
2. Change what you need:

   | Field | What to enter |
   |---|---|
   | **Full Name** | Up to 64 characters |
   | **Original password** | Your current password. Needed only for a new password. |
   | **New Password** | At least 8 characters, with an English letter, a number and a symbol |
   | **New password (again)** | The new password once more |
   | **Allowed client IPs** | The addresses you may log in from, such as `10.20.30.40` or `10.20.30.0/24`. Empty means anywhere. |
   | **2FA Enabled** | See [Turn on two-factor authentication](#2fa-setup) |

   ![](images/my_account_information.webp)

3. Click **Update**.
4. If you entered a new password, click **Confirm**. You are logged out. Log in with the new password.

<a id="2fa-setup"></a>

## Turn on two-factor authentication

With two-factor authentication (2FA), logging in also takes a code from an authenticator app on your phone or computer, such as Google Authenticator, 1Password or Bitwarden. If **My Account Information** does not show **2FA Enabled**, your server does not offer it. Ask your administrator.

1. In **My Account Information**, turn on **2FA Enabled**. **2FA Setup** opens.
2. In your authenticator app, scan the QR code. If you cannot scan it, type the key shown below it.

   ![=520px](images/2fa_setup.webp)

3. Enter the 6-digit code that the app shows and click **OK**. The message **Enabled 2FA** appears.

From now on, [log in with a one-time password](login.md#otp-login). If you lose your authenticator app, ask your administrator to turn 2FA off.

<a id="turn-off-2fa"></a>

### Turn off two-factor authentication

1. In **My Account Information**, turn off **2FA Enabled**. A dialog asks whether you are sure.
2. Click **Yes**. From now on, your password alone is enough to log in.

<a id="my-keypair-information"></a>

## Manage your keypairs

Programs such as the command-line client log in with a keypair: an access key and a secret key. You have at least one. One of them is your main access key, which the WebUI itself uses.

To see your keypairs, click **Preferences** in the user menu, then **Config** next to **My Keypair Information**. **My Keypair Management** opens.

![](images/my_keypair_management.webp)

<a id="issuing-a-new-keypair"></a>

### Issue a keypair

:::warning
The secret key is shown only once, right after you issue the keypair. If you lose it, issue another one.
:::

1. Click **Issue New Keypair**. **Keypair Credential Information** shows the new keys.

   ![=640px](images/keypair_credential_info.webp)

2. Click **Download CSV**, or copy the **Access Key** and the **Secret Key** to a safe place.
3. Close the dialog.

<a id="managing-active-keypairs"></a>

### Change the main access key

Do this, for example, before you deactivate or delete the keypair that is the main one now.

1. Save your work in the WebUI. This change logs you out.
2. Click **Set as Main** on the keypair you want to use as the main one, and confirm. **Re-Login Required** appears.
3. Click **Confirm**. You are logged out.
4. Log in again.

<a id="managing-inactive-keypairs"></a>

### Deactivate or delete a keypair

Deactivate a keypair when nothing should log in with it any more.

1. The main access key cannot be deactivated. If this keypair is the main one, [change the main access key](#managing-active-keypairs) first.
2. Click **Deactivate** on the keypair and confirm. It moves to the **Inactive** list.

To bring it back later, select **Inactive** and click **Restore**. You can also delete a deactivated keypair for good.

:::danger
A deleted keypair cannot be brought back.
:::

1. Select **Inactive** and click **Delete Keypair**.
2. Type `Permanently Delete` and confirm.

<a id="user-ssh-keypair-management"></a>

## Register your SSH public key

With your own key registered, you can connect to your sessions [with SSH or SFTP](sftp_to_container.md#ssh-sftp-container). A session that is already running does not get the new key. Keep the private key on your computer. Only the public key goes to Backend.AI. If you have no key yet, run `ssh-keygen -t ed25519` in a terminal on your computer. The public key is then in the file `id_ed25519.pub` in the `.ssh` folder.

Backend.AI keeps one public key. A new one replaces it, so a computer that has only the old key can no longer connect to new sessions.

1. In the user menu, click **Preferences**.
2. Click **Config** next to **SSH Keypair Management**.
3. **Public Key** shows the key registered now, if there is one. Replace it with your public key, which is one line in OpenSSH format and starts with, for example, `ssh-ed25519`.

   ![=520px](images/ssh_keypair_dialog.webp)

4. Click **Save**. If the key is not accepted, the dialog stays open and says why.

Some Windows programs, such as PuTTY, need the private key in PPK format. Convert it [with PuTTYgen](sftp_to_container.md#for-windows-filezilla) on your computer.

<a id="login-sessions-tab"></a>

## See where you are logged in

**Login Sessions** in **Preferences** lists every place where your account is logged in, and when it was last used there.

![](images/login_sessions_tab.webp)

<a id="revoking-a-login-session"></a>

### End a login

1. Click **Revoke Session** on the login you do not need or do not recognize.
2. Click **Revoke**. That place is logged out at once.

If it is the login you are using now, you have to log in again. If you did not recognize it, [change your password](#my-account) too.

<a id="login-history-tab"></a>

## Check your login history

**Login History** in **Preferences** lists the logins to your account and the failed attempts, with the address each came from. An address may be partly hidden if your administrator chose so. **Failure Reason** may say more about a failed attempt.

![](images/login_history_tab.webp)

<a id="result-values"></a>

### What the results mean

| Result | What happened |
|---|---|
| **SUCCESS** | You logged in. |
| **FAILED_INVALID_CREDENTIALS** | The email address or password was wrong. |
| **FAILED_USER_INACTIVE** | The account is not active. |
| **FAILED_BLOCKED** | Logins were blocked for a while after too many failed attempts. |
| **FAILED_PASSWORD_EXPIRED** | The password has expired. |
| **FAILED_REJECTED_BY_HOOK** | An extra check on the server refused the login. |
| **FAILED_SESSION_ALREADY_EXISTS** | The account had reached its [number of logins at one time](login.md#concurrent-session-detection). |
| **LOGOUT** | You logged out. |
| **REVOKED_BY_USER** | You ended the login yourself, or you changed your password, which ends all logins. |
| **REVOKED_BY_ADMIN** | An administrator ended it. |
| **EVICTED** | A newer login to your account took its place, because the [number of logins at one time](login.md#concurrent-session-detection) was reached. |
| **EXPIRED** | It ran out of time. |
