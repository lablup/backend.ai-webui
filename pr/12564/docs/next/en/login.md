---
navTitle: Login
---

# Sign up and Log in

<a id="sign-up"></a>

## Sign up

When you launch the WebUI, the login dialog appears. If you haven't signed up
yet, click the `Sign up` link at the bottom of the dialog.

![](images/login_dialog.webp)

Enter the required information, read and agree to the Terms of Service /
Privacy Policy, and click the `Sign up` button. Depending on your system settings,
you may need to enter an invitation token to sign up. A verification email may
be sent to verify that the email is yours. If the verification email is sent, you
will need to read the email and click the link inside to pass verification
before you can log in with your account.

![=400px](images/signup_dialog.webp)

:::note
Depending on the server configuration and plugin settings, signing up by
anonymous user may not be allowed. In that case, please contact the administrator
of your system.
:::

:::note
To prevent malicious users from guessing user's password, passwords must be
8 or more characters with at least one alphabet(s), number(s), and special
character(s).
:::

<a id="log-in"></a>

## Log in

Enter your email (or username) and password, then click the `Login` button.

![](images/login_dialog.webp)

Logging in from the login dialog with your email (or username) and password
always starts a new login session. If a login session is still active in the
same browser, it ends first, including in the browser's other tabs. That session
stays ended even if you enter a wrong password. While you are logged in,
reloading the page or opening the WebUI in another tab continues your login
session without the login dialog.

:::note
The login screen displays an animated Diagonal Weave background pattern behind the
login dialog. The animation is automatically disabled if your operating system is set
to reduce motion. The application version and build information appear in the
bottom-left corner, and copyright information appears in the bottom-right corner of the
screen. The first field is automatically focused when the login dialog opens — the
email/username field in `Session` mode, or the **API Key** field in `API` mode.
:::

<a id="connection-mode"></a>

### Connection mode

If enabled by your administrator, a mode selector appears at the top of the
login dialog allowing you to choose between `Session` mode and `API` mode.

- **Session**: The standard login mode. Enter your email/username and password
  to authenticate. This is the default mode for most users.
- **API**: Log in directly to a Backend.AI Manager with a keypair. Enter the
  Manager address, your **API Key**, and your **Secret Key** instead of email
  and password. This mode cannot be selected when the WebUI is set to connect
  through a Backend.AI Webserver.

<a id="api-endpoint"></a>

### API endpoint

If your administrator has not fixed the endpoint, the login dialog first asks
which server to connect to. Enter the URL of the Backend.AI Webserver in the
**Login Endpoint** field and click the `Continue` button. Once the WebUI
reaches the server, the login form appears. To connect to a different server,
click `Change endpoint` on the login form.

The WebUI remembers the endpoint you connected to, so the next time the login
form appears without this step.

:::note
Depending on the installation and setup environment of the Webserver, the
endpoint might be fixed. In that case, the login form appears right away and
the endpoint cannot be changed.
:::

:::note
Backend.AI keeps the user's password securely through a one-way hash. BCrypt,
the default password hash of BSD, is used, so even the server admins cannot
know the user's password.
:::

<a id="sso-login"></a>

### SSO login (SAML / OpenID)

If your administrator has configured Single Sign-On (SSO), additional login
buttons may appear below the standard `Login` button:

- **Login with SAML**: Authenticate using your organization's SAML identity
  provider.
- **Login with [Realm Name]**: Authenticate using an OpenID Connect provider.
  The button label shows the realm name configured by your administrator.

Click the appropriate SSO button to be redirected to your organization's
identity provider for authentication.

:::note
SSO login options are only visible when enabled by your system administrator.
:::

<a id="otp-login"></a>

### OTP login (two-factor authentication)

If two-factor authentication (2FA) is enabled for your account, an additional
OTP (One-Time Password) field appears after you enter your email and password.

![](images/ask_otp_when_login.webp)

Open your authenticator application (such as Google Authenticator, 1Password,
or Bitwarden) and enter the 6-digit code in the OTP field to complete login.

<a id="totp-setup-on-login"></a>

### TOTP setup on first login

If your administrator requires two-factor authentication and you have not yet
set up TOTP, a setup dialog appears when you enter your email and password and
click the `Login` button. Scan the QR code with your authenticator application
or manually enter the provided key, then enter the 6-digit verification code to
complete the setup. The login dialog then shows the OTP field. Enter the OTP
code and click the `Login` button again.

After setting up TOTP, you will need to enter the OTP code on every subsequent
login.

:::note
For more details about enabling or disabling 2FA from your account settings,
refer to the [2FA Setup](header.md#2fa-setup) section in Top Bar Features.
:::

<a id="expired-password"></a>

### When your password has expired

If your password has expired, the `Please change your password.` dialog appears
when you click the `Login` button. Enter a new password, different from the
current one, in the **New Password** and **New password (again)** fields and
click the `Update` button. The WebUI then logs you in with the new password.

<a id="unsupported-manager-version"></a>

### Unsupported Backend.AI version

Each WebUI version works only with Backend.AI managers of a certain release or
later. When the WebUI connects to the endpoint and finds that the Backend.AI
manager is older than that, it does not sign you in. This also applies when you
return to the WebUI with a login that is still active, and that login is signed
out. Instead, the `Unsupported Backend.AI version` dialog appears and cannot be
closed. It shows the following information:

- **WebUI version**: The version of the WebUI you are using.
- **Minimum compatible Backend.AI version**: The oldest Backend.AI release line
  this WebUI can sign in to (for example, `26.10`). Only the first two numbers
  of a version are compared.
- **Current Backend.AI manager version**: The version of the manager behind the
  endpoint you connected to.

To continue, do one of the following:

- If the login dialog lets you enter the [API endpoint](#api-endpoint), click
  `Change endpoint` and connect to an endpoint that runs a supported Backend.AI
  version.
- Otherwise, the dialog offers no action. Ask your administrator to upgrade
  Backend.AI to the minimum compatible version or later, or to provide a WebUI
  version that matches the current Backend.AI version.

:::note
If you sign in with a token link (for example, from an external portal), the
same information appears on an error card that has no buttons, so you cannot
retry. Contact your administrator in this case as well.
:::

<a id="concurrent-session-detection"></a>

### Concurrent session detection

If you attempt to log in while your account is already logged in from another
browser or device, a confirmation dialog will appear informing you that an
existing session is active. You can choose to end the existing session and
proceed with the new login, or cancel to keep the existing session.

:::note
This feature helps prevent unintended concurrent access to your account. If you
see this dialog unexpectedly, it may indicate that someone else is using your
credentials. In that case, proceed with the login to terminate the other session
and consider changing your password.
:::

After logging in, you can check the information of the current resource usage on
the Dashboard.

By clicking the user icon in the upper-right corner, you will see the user menu.
You can log out by selecting the `Log Out` menu item.

![=175px](images/signout_button.webp)

:::note
If the server cannot confirm your logout, the WebUI shows the warning "Signed
out on this device, but the server could not confirm it. Your server session may
still be active." The login dialog then appears with this warning each time you
open the WebUI, until you log in again or the server confirms the logout.
:::

:::note
If your system has a login session timer enabled, you will be automatically
logged out when the timer expires. For details, see the
[Login Session Timer](header.md#login-session-timer) section in Top Bar Features.
:::

<a id="when-you-forgot-your-password"></a>

## When you forgot your password

If you have forgotten your password, click the `Forgot password?` text and
then the `Change` link on the login panel. A dialog will appear where you can
enter your email address to receive a password change link. Follow the
instructions in the email to reset your password.

![=520px](images/forgot_password_panel.webp)

:::note
Depending on the server configuration, the password change feature may not be
available. In that case, contact your administrator.
:::

<a id="sidebar-menus"></a>

## Sidebar menus

<a id="menus-available-to-your-role"></a>

### Menus available to your role

Project-admin entries are evaluated against **the currently selected project**,
not against your account as a whole. The project you are working in is
part of the page address, so switching projects with the project selector in the
header re-evaluates your role: the same account can be a project admin in one
project and a regular user in another, and the sidebar gains or loses the
project-admin entries accordingly. The same is true when you open a bookmark or a
shared link that names a specific project — the sidebar reflects your role in
that project as soon as the page loads.

For the entries a project admin receives and what each of them shows, see
[The Project Admin sidebar](project_admin.md#the-project-admin-sidebar) in the Project Admin
Features chapter.

### Resizing the sidebar

Change the size of the sidebar via the buttons on the right side of the sidebar.
Click it to significantly reduce the width of the sidebar, giving you a wider view of its contents.
Clicking it again will return the sidebar to its original width.
You can also use the shortcut key ( `[` ) to toggle between the narrow and original sidebar widths.

![=268px](images/menu_collapse.webp)

<a id="pages-you-cannot-open"></a>

### Pages you cannot open

If you open an address you are not allowed to see — for example a bookmark saved
while you held a different role, or a link shared by an administrator — the WebUI
replaces the page content with an **Unauthorized Access** page. The page shows
the address you tried to open, explains that you do not have permission to access
it, and offers a button that takes you to the first page that is available to
you. The sidebar falls back to the general menu at the same time, so you can keep
navigating without logging out.

![](images/unauthorized_access_page.webp)

:::note
Seeing this page does not mean something is wrong with your account. It means the
page requires a role you do not hold in the project named in the address. If you
expect to have access, ask your administrator to check your role for that
project.
:::
