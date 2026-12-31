---
navTitle: Login
---

# Login and sign-up

To log in you need the address of your WebUI and an account. If you have no account, see [Sign up](#sign-up).

<a id="log-in"></a>
<a id="log-in-to-the-webui"></a>

## Log in

1. Open the address of your WebUI. If you are asked for a **Login Endpoint**, [enter the server address](#api-endpoint) first.
2. Enter your email address and your password. A username works only if your administrator says so.
3. Click **Login**.

![](images/login_dialog.webp)

If two-factor authentication is on for your account, you are then asked for [a one-time password](#otp-login).

When you log in with an email address, all tabs of the browser share that login. If you log in again, the earlier login ends in every tab, even if the new password is wrong. To use two accounts at the same time, open the second one in a private window or in another browser.

<a id="api-endpoint"></a>

### Choose the server

If your administrator has not set a server, you are asked for its address before you log in.

1. In **Login Endpoint**, enter the address of the Backend.AI Webserver, starting with `http://` or `https://`. It can differ from the address of the WebUI. If you do not know it, ask your administrator.
2. Click **Continue**. The login form for that server appears.

The WebUI remembers the address and skips this step next time. Addresses you used before are listed under the field. To use another server, click **Change endpoint** on the login form.

<a id="connection-mode"></a>

### Log in with an API key

If your administrator allows it, the login form lets you choose between **Session** (email and password) and **API** (a keypair). You cannot select **API** when the WebUI connects through a Backend.AI Webserver.

Your administrator can tell you the address of the Backend.AI Manager. The secret key is shown only once, when a keypair is issued. If you did not keep it, [issue a new keypair](my_account.md#issuing-a-new-keypair). If you cannot log in yet, ask your administrator.

1. Select **API**.
2. In **Endpoint**, enter the address of the Manager. If you do not see the field, click **Advanced**.
3. Enter the **API Key** and the **Secret Key** of your keypair.
4. Click **Login**.

<a id="sso-login"></a>

### Log in with your organization's account

If your administrator has set up single sign-on (SSO), more buttons appear below **Login**:

- **Login with SAML** uses your organization's SAML identity provider.
- **Login with** followed by a name uses an OpenID Connect provider with that name.

Click the button and log in on the page of the provider. You then return to the WebUI.

<a id="otp-login"></a>

### Log in with a one-time password

If two-factor authentication (2FA) is on for your account, **One-time password** appears after you click **Login**.

1. Open your authenticator app, for example Google Authenticator, 1Password or Bitwarden.
2. Enter the 6-digit code it shows for Backend.AI and click **Login**.

![](images/ask_otp_when_login.webp)

<a id="totp-setup-on-login"></a>

### Set up 2FA at your first login

If your administrator requires 2FA and you have not set it up, a setup dialog appears after you click **Login**.

1. Scan the QR code with your authenticator app, or type the key shown below the QR code into the app.
2. Enter the 6-digit code from the app and click **OK**. The login form returns and asks for a one-time password.
3. Enter the next code from the app and click **Login**.

From then on, every login asks for a code. You can [turn 2FA on or off in your account settings](my_account.md#2fa-setup). If you lose your authenticator app, ask your administrator to turn 2FA off.

<a id="sign-up"></a>

## Sign up

You can create an account yourself if the login form has a **Sign up** link. If it does not, ask your administrator for an account.

1. On the login form, click **Sign up**.
2. Enter your **Email**. **User Name** is optional.
3. If **Invitation Token** is shown, enter the token your administrator gave you.
4. Enter a password in **Password** and again in **Verify Password**. It needs at least 8 characters, with an English letter, a number and a symbol.
5. Read the **Terms of Service** and the **Privacy Policy**, and select the checkbox to agree.
6. Click **Sign up**.

![=400px](images/signup_dialog.webp)

If you receive a verification email, open the link in it before you log in. If no email comes and you cannot log in, ask your administrator whether your account needs approval.

<a id="when-you-forgot-your-password"></a>

## Reset a forgotten password

1. On the login form, click **Change** next to **Forgot password?**. **Send change password email** opens.
2. Enter the email address of your account and click **Send**.
3. Open the link in the email and set a new password.

![=520px](images/forgot_password_panel.webp)

If the login form has no **Change** link, ask your administrator to reset your password.

<a id="log-out"></a>

## Log out

Click your name in the upper-right corner and select **Log Out**. If the top bar shows a timer, you are logged out when it reaches zero. You can [extend the time](header.md#login-session-timer) before that.

:::warning
If you see **Signed out on this device, but the server could not confirm it. Your server session may still be active.**, log in again and then log out again. If the message comes back, open [Login Sessions](my_account.md#login-sessions-tab) in another browser and end that login there.
:::

<a id="if-you-cannot-log-in"></a>

## If you cannot log in

| Message | What it means | What to do |
|---|---|---|
| **Login information mismatch. Check your information** | The email or password is wrong, or you entered a username. | Type them again, with your email address. If you forgot the password, [reset it](#when-you-forgot-your-password). |
| **There have been too many login failures in a short time. Login is blocked for a while.** | The server blocks more attempts for some time. | Wait, then try again. If it is urgent, ask your administrator to lift the block. |
| **Cannot connect to the server.** and a hint | The server is down, or your network does not reach it. | Check your network. If other sites open, tell your administrator. |
| **Login failed. Check login information.** | The server refused the login for another reason. | Read the reason below the message, and send it to your administrator if it does not help. |
| **This server serves no config.toml. Check that the address is a Backend.AI Webserver.** | The address belongs to something other than a Backend.AI Webserver. | Ask your administrator for the right address. |

<a id="concurrent-session-detection"></a>

### Logged in elsewhere

**Logged in elsewhere** opens when you have reached the number of logins your administrator allows at one time. **Login** ends your oldest login and logs you in here. Your compute sessions keep running. **Cancel** leaves your other logins as they are. Without this window, you can still be logged in elsewhere: see [Login Sessions](my_account.md#login-sessions-tab).

:::warning
Another login can be a browser that you closed without logging out. If you cannot explain it, someone may know your password. Click **Login**, then [change your password](my_account.md#my-account). This ends all your logins, including this one, so log in again with the new password.
:::

<a id="expired-password"></a>

### Expired password

If your password has expired, **Please change your password.** opens when you click **Login**.

1. In **New Password** and **New password (again)**, enter a password different from the current one. It needs at least 8 characters, with an English letter, a number and a symbol.
2. Click **Update**. You are logged in with the new password.

<a id="unsupported-manager-version"></a>

### Unsupported Backend.AI version

A WebUI version works only with Backend.AI managers of a certain version or later. If the manager of your server is older, **Unsupported Backend.AI version** opens and you cannot log in. If you were still logged in, you are logged out.

The dialog shows the version of this WebUI, the oldest manager version it can log in to (only the first two numbers count), and the version of your server. Your administrator needs all three.

If the dialog has a **Change endpoint** button, click it and connect to a newer server. Otherwise ask your administrator to upgrade Backend.AI or to give you a WebUI that works with the present version.

If you came through a link from another portal, the same information appears on a page without buttons. Ask your administrator in that case too.
