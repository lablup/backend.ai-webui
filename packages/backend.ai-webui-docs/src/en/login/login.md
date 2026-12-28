---
navTitle: Login
---

# Login and sign-up

To log in you need the address of your WebUI and an account. If the login form has no **Sign up** link, only an administrator can create the account for you.

<a id="log-in"></a>

## Log in

1. Open the address of your WebUI. If you are asked for a **Login Endpoint**, [enter the server address](#api-endpoint) first.
2. Enter your email or username and your password.
3. Click **Login**.

![](../images/login_dialog.webp)

If the server uses two-factor authentication, it then asks for [a one-time password](#otp-login).

<a id="api-endpoint"></a>

### Choose the server

The login form asks for a server only when your administrator has not set one, and in the desktop app.

1. In **Login Endpoint**, enter the address of the Backend.AI Webserver, starting with `http://` or `https://`.
2. Click **Continue**. The login form for that server appears.

The WebUI remembers the address and skips this step next time. Addresses you used before are listed under the field. To use another server, click **Change endpoint** on the login form.

<a id="connection-mode"></a>

### Log in with an API key

If your administrator allows it, you can switch the login form between **Session** and **API**. **Session** is the normal login with a password. With **API**, you enter the address of a Backend.AI Manager and a keypair, its **API Key** and **Secret Key**. You cannot select **API** when the WebUI connects through a Backend.AI Webserver.

<a id="sso-login"></a>

### Log in with your organization's account

If your administrator has set up single sign-on (SSO), more buttons appear below **Login**:

- **Login with SAML** uses your organization's SAML identity provider.
- **Login with** followed by a name uses an OpenID Connect provider with that name.

Click the button and log in on the page of the provider. You then return to the WebUI.

<a id="otp-login"></a>

### Log in with a one-time password

If two-factor authentication (2FA) is on for your account, **One-time password** appears after you enter your email and password.

1. Open your authenticator app, for example Google Authenticator, 1Password or Bitwarden.
2. Enter the 6-digit code it shows for Backend.AI and click **Login**.

![](../images/ask_otp_when_login.webp)

<a id="totp-setup-on-login"></a>

### Set up 2FA at your first login

If your administrator requires 2FA and you have not set it up, a setup dialog appears after you click **Login**.

1. Scan the QR code with your authenticator app, or type the key shown below the QR code into the app.
2. Enter the 6-digit code from the app. The login form returns and asks for a one-time password.
3. Enter the next code from the app and click **Login**.

From then on, every login asks for a code. You can [turn 2FA on or off in your account settings](#2fa-setup).

<a id="sign-up"></a>

## Sign up

You can create an account yourself if the login form has a **Sign up** link. If it does not, ask your administrator for an account.

1. On the login form, click **Sign up**.
2. Enter your **Email** and a **User Name**.
3. If **Invitation Token** is shown, enter the token your administrator gave you.
4. Enter a password in **Password** and again in **Verify Password**. It needs at least 8 characters, with a letter, a number and a symbol.
5. Read the **Terms of Service** and the **Privacy Policy**, and select the checkbox to agree.
6. Click **Sign up**.

![=400px](../images/signup_dialog.webp)

If you receive a verification email, open the link in it before you log in.

<a id="when-you-forgot-your-password"></a>

## Reset a forgotten password

1. On the login form, click **Change** next to **Forgot password?**. **Send change password email** opens.
2. Enter the email address of your account and click **Send**.
3. Open the link in the email and set a new password.

![=520px](../images/forgot_password_panel.webp)

If the login form has no **Change** link, ask your administrator to reset your password.

<a id="log-out"></a>

## Log out

Click your name in the upper-right corner and select **Log Out**. If the top bar shows a timer, you are logged out when it reaches zero. You can [extend the time](#login-session-timer) before that.

<a id="if-you-cannot-log-in"></a>

## If you cannot log in

| Message | What it means | What to do |
|---|---|---|
| **Login information mismatch. Check your information** | The email, username or password is wrong. | Type them again. If you forgot the password, [reset it](#when-you-forgot-your-password). |
| **There have been too many login failures in a short time. Login is blocked for a while.** | The server blocks more attempts for some time. | Wait, then try again. |
| **Email verification is required. Please check your inbox and verify your email address.** | You have not opened the link in the verification email. | Open the link, then log in. |
| **Can't connect to this server. Check the address and your network, then try again.** | The server address is wrong, or the server cannot be reached. | Check the address and your network. |
| **This server serves no config.toml. Check that the address is a Backend.AI Webserver.** | The address belongs to something other than a Backend.AI Webserver. | Ask your administrator for the right address. |
| **The server is currently under maintenance. Please try again later.** | An administrator has closed the server for maintenance. | Try again later. |
| **Monitor role users are not allowed to log in.** | Accounts with the monitor role cannot use the WebUI. | Use another account. |

<a id="concurrent-session-detection"></a>

### Logged in elsewhere

If your account is already logged in on another browser or computer, **Logged in elsewhere** opens. **Login** ends the other login and logs you in here. **Cancel** leaves the other login as it is.

:::warning
If you did not log in anywhere else, someone may know your password. Click **Login** to end the other login, then [change your password](#my-account).
:::

<a id="expired-password"></a>

### Expired password

If your password has expired, **Please change your password.** opens when you click **Login**. Enter a password different from the current one in **New Password** and **New password (again)**, then click **Update**. You are logged in with the new password.

<a id="unsupported-manager-version"></a>

### Unsupported Backend.AI version

A WebUI version works only with Backend.AI managers of a certain version or later. If yours is older, **Unsupported Backend.AI version** opens and you cannot log in. If you were still logged in, you are logged out. The dialog shows:

- **WebUI version**: the version of this WebUI.
- **Minimum compatible Backend.AI version**: the oldest version this WebUI can log in to, for example `26.10`. Only the first two numbers count.
- **Current Backend.AI manager version**: the version of the server you connected to.

If the dialog has a **Change endpoint** button, click it and connect to a newer server. Otherwise ask your administrator to upgrade Backend.AI, or for a WebUI that fits its version.

If you came through a link from another portal, the same information appears on a page without buttons. Ask your administrator in that case too.
