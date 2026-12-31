---
navTitle: Troubleshooting
---

# Troubleshooting

Look for what you see in the headings below. These problems are described on other pages:

- [You cannot log in](login.md#if-you-cannot-log-in)
- [SSH or SFTP does not connect](sftp_to_container.md#connection-errors)
- [A chat model does not answer](chat.md#model-connection-settings)

For anything else, tell your administrator what you did, when, and what the message on the screen said.

<a id="offline-banner"></a>

## A banner says there is a network or server problem

| Banner | What it means | What to do |
|---|---|---|
| Red: **Offline: Not connected to any networks.** | Your computer has no network. | Reconnect. The banner goes away by itself in a few seconds. |
| Yellow: **The server is taking longer to respond. Please wait a moment** | The server is slow. | Wait. If it stays, tell your administrator. |

If pages show errors and there is no banner, the server itself may be down. Ask your administrator.

<a id="refresh-failure-notice"></a>

## A notice says that some of the content was not refreshed

If **Couldn't refresh some of the content. The previous content is shown.** appears at the top of the page, part of what you see may be out of date.

1. Click **Try again**. The notice disappears when the refresh succeeds.
2. If the notice stays, check your network connection.
3. If that does not help, tell your administrator.

If buttons in an open folder are disabled with the message **Couldn't check your permission. Try again later.**, close the folder and open it again.

<a id="route-error-pages"></a>
<a id="pages-you-cannot-open"></a>

## An error page opens instead of the page you want

| Message | What it means | What to do |
|---|---|---|
| **Page not Found...** | No page has this address. The link is old or mistyped. | Open the page from the sidebar and save a new bookmark. |
| **Project '...' was not found or you don't have access to it.** | You are not a member of the project in the address, or it does not exist. | Select another project in the top bar, or ask an administrator to add you. |
| **No accessible projects.** | You do not belong to any project yet. | Ask an administrator to add you to one. |
| **Unauthorized Access** | Your role does not allow this page. | Ask an administrator if you need it. |

![](images/project_not_found_or_no_access.webp)

The pages **Page not Found...** and **Unauthorized Access** have a button that takes you to the first page you can use.

<a id="reload-the-page"></a>

## A page looks broken or a list is out of date

1. Reload the page with `Ctrl+R`, or `Cmd+R` on a Mac. This also works in the desktop app.
2. If that does not help, reload without the cache. In Chrome, press `Ctrl+Shift+R`, or `Cmd+Shift+R` on a Mac.
3. If the page still looks broken, check that your browser is [new enough](installation.md#supported-browsers).

<a id="jupyter-does-not-open"></a>

## Jupyter Notebook does not open

If other apps such as the terminal open, your own Jupyter may be in the way. This happens when you installed Jupyter with pip in a folder that is mounted at `/home/work/.local` in every session.

1. Open the terminal of a session in which Jupyter Notebook does not open, and run `pip list --user`. It lists the packages in the folder, but only those for the Python version of that session.
2. Remove `notebook` and the packages whose names start with `jupyter`, but only those in the list. For example, run `pip uninstall jupyterlab`. The other packages stay.
3. Start a new session and open Jupyter Notebook there.
4. If it still does not open, turn off the [auto-mount](mount_vfolder.md#automount-folder) of that folder and start another session. Sessions then do not have any of the packages in it.

If you never installed Jupyter, or if other apps do not open either, tell your administrator.

<a id="install_pip_pkg"></a>

## Installed Python packages are gone in the next session

Packages that you install with pip go to `/home/work/.local`, which is deleted with the session. [Keep them in a folder](mount_vfolder.md#using-pip-with-automountfolder) that is mounted in every session.

<a id="installing_apt_pkg"></a>

## You cannot install a package with apt or yum

These commands need `sudo`, which is normally not allowed in a session.

If you need the package, ask your administrator.

<a id="sftp-disconnection"></a>

## An SFTP transfer stops

A connection opened from the desktop app runs through the app. When you close the app, the transfer stops. If you did not close it, see [Connection errors](sftp_to_container.md#connection-errors).

1. Start the desktop app again and log in.
2. Open [SSH / SFTP](sftp_to_container.md#ssh-sftp-container) in the session again. The connection does not come back by itself.
3. Restart the transfer, and keep the app open until it ends.

<a id="admin-troubleshooting"></a>

## For administrators

<a id="users-cannot-open-apps"></a>

### Users cannot open apps

If no app opens for anybody, check the App Proxy first. It is the server program that connects a browser to the apps in a session. Restart it, or ask the person who installed the server. If only SSH or SFTP fails, ask for the exact message and look it up in [Connection errors](sftp_to_container.md#connection-errors).

<a id="used-resources-do-not-match"></a>

### Used resources do not match the running sessions

This can happen after a container or the network fails. As a superadmin, open **Maintenance** and click [**Recalculate Usage**](admin_maintenance.md#server-management).

<a id="pushed-image-does-not-appear"></a>

### A new image does not appear

Backend.AI does not notice by itself that an image was pushed to a registry. As a superadmin, [rescan the registry](admin_environments.md#manage-docker-registry) in **Environments**, or all registries in [**Maintenance**](admin_maintenance.md#server-management).
