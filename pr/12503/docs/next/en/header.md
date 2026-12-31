---
navTitle: Top Bar
---

# Top bar and sidebar

The sidebar on the left opens the pages of the WebUI. The top bar holds what you need on every page: the project you work in, search, notifications, help, and your account.

<a id="sidebar-menus"></a>

## Sidebar menus

![=268px](images/menu_collapse.webp)

| Menu | What you do there |
|---|---|
| **Dashboard** | [See your sessions and free resources](dashboard.md#user-dashboard), and start something new |
| **Data** | [Keep and share files in storage folders](vfolder.md#vfolders) |
| **Sessions** | [Start and manage compute sessions](session_page.md#session-page) |
| **My Environments** | [Manage the images you saved from your sessions](my_environments.md#my-environments) |
| **Chat** | [Talk to deployed models](chat.md#chat-page) |
| **Deployments** | [Serve a model at an address](deployment.md#model-serving) |
| **Model Store** | [Deploy a model that is ready to use](model_store.md#model-store) |
| **Statistics** | [Look up what you used](statistics.md#allocation-history) |

Your administrator decides whether **Agent Summary** (the free resources of each agent) and **FastTrack** (a separate product for pipelines) appear too. **AI Agents** appears when you turn on that [experimental feature](user_settings.md#experimental-features).

To make the sidebar narrow or wide again, click the arrow on its right edge or press `[`.

<a id="menus-available-to-your-role"></a>

### Administrator menus

If you are an admin of the project selected in the top bar, **Project Settings** appears at the top of the sidebar. It disappears when you switch to a project you do not manage. See [the menus of a project admin](project_admin.md#the-project-admin-sidebar).

A superadmin opens the menus for the whole system with **Switch to Admin Console** in the user menu.

<a id="project-selector"></a>

## Project selector

Your sessions, deployments and project folders belong to a project, and each project has its own resource limits. Check the project here before you create something.

To switch, click the project name in the top bar and select another one. **My Project** is your personal project. When you log in, the project you used last is selected.

After you switch, the pages show what belongs to that project. Sessions in your other projects keep running.

If you are on a project admin page and select a project you do not manage, **Leave admin mode?** opens. Click **Confirm** to go on to that project's normal pages.

The admin console has no project selector, because its pages cover all projects.

If a page says that a project was not found, see [what the error pages mean](trouble_shooting.md#route-error-pages).

<a id="search"></a>

## Search

Search finds pages, tabs and settings by name, and runs a few common actions.

1. Click the magnifier in the top bar, or press `Ctrl+K` (`Cmd+K` on macOS).
2. Type a word. **Found in** under a result means that the word is in its description, not in its name.
3. Select a result with the arrow keys and press `Enter`.

![=640px](images/global_search_palette.webp)

Before you type, the search lists what you opened last and these actions:

- **Create**: start a session, create a folder, or create a deployment.
- **Appearance**: change the display mode or the language.
- **Panels & help**: open your settings, the notifications or the manual, or fold the sidebar.

<a id="notification"></a>

## Notifications

Click the bell or press `]` to see what the WebUI is doing for you, for example a session that is starting. Press `]` again to close the panel.

<a id="login-session-timer"></a>

## Login session timer

If your administrator has turned the timer on, the top bar shows how long you stay logged in. At zero you are logged out, but your compute sessions keep running. To restart the timer, click **Extend login session** next to it. Reloading the page or opening a new tab does not restart it.

Without the timer, the server can still log you out after a while.

<a id="theme-mode"></a>

## Display mode

Click the sun or moon button to switch between light and dark mode. When the **WebUI Assistant** [experimental feature](user_settings.md#experimental-features) is on, its button replaces the sun or moon button. You then change the mode with [Search](#search).

<a id="help"></a>

## Help

Click the question mark to open this manual at the page about your current screen. It opens in a new tab, in your language if the manual has it and in English otherwise. Your administrator can point the button to another address or hide it.

<a id="responsive-layout"></a>

## On a narrow screen

The sidebar is hidden behind a menu button in the top bar. **Dark mode** (or **Light mode**) and **Help** move into the user menu.

<a id="user-menu"></a>

## User menu

Click your name in the upper-right corner. The menu shows your name, your email address and your role, and these items:

![=212px](images/user_drop_down.webp)

| Item | What it does |
|---|---|
| **Switch to Admin Console**, **Switch to User Console** | Moves between the admin pages and the normal pages. Only superadmins see it. |
| **About Backend.AI** | Shows the versions of the WebUI and the server, and the license. |
| **My Account** | [Changes your name, password and 2FA](my_account.md#my-account). |
| **Preferences** | [Changes the settings of the WebUI and your keypairs, and shows the logs](user_settings.md#user-settings). |
| **Downloads** | [Downloads the desktop app or the command-line client](#download-the-app). Your administrator decides whether it appears. |
| **Log Out** | Logs you out. |

<a id="downloads"></a>
<a id="download-the-app"></a>

### Downloads

**Downloads** opens a dialog with a tab for each download your administrator offers.

![=520px](images/downloads_desktop_app_tab.webp)

To get the desktop app, which is the WebUI without a browser:

1. On the **Desktop App** tab, select your operating system in **OS**.
2. Click the button for the processor of your computer.
3. [Install the app](installation.md#install-the-desktop-app).

To use Backend.AI from the command line, open the **CLI** tab and choose one of two ways:

- **Download standalone executable** needs no Python. There is no file for Windows or for Macs with an Intel processor. Select your operating system, click the button for your processor, then run the commands shown below the buttons. In the commands for Linux, replace `<os>-<arch>` with the end of the name of your file, for example `linux-x86_64`.
- **Install via pip** shows commands that install the client version of your server. It needs Python 3.13. Copy the commands, and replace `<your-access-key>` and `<your-secret-key>` with [your own keypair](my_account.md#my-keypair-information) before you run them. If you did not keep the secret key, [issue a new keypair](my_account.md#issuing-a-new-keypair).

<a id="session-monitor"></a>

## Session monitor

The session monitor is an [experimental feature](user_settings.md#experimental-features). Turn on **Session monitor** in **Preferences** to use it.

It counts your sessions in the top bar on every page. Click it to open the list of those sessions. To choose what it watches and shows, click the gear in that list.

![=618px](images/session_monitor_popover.webp)

If **Nearest idle termination, with alerts** is on in its settings, you get a notification 30 and 10 minutes before the server ends an [idle session](session_idle_checks.md#idleness-checks). The notifications come only while the WebUI is open in a browser tab.

<a id="announcement-banner"></a>

## Announcement banner

A banner at the top of the page is a message from your administrator. If **See Details** is shown, click it to read all of it. After you close the banner, it stays hidden in this browser tab until the announcement changes.

A superadmin can change the message with **Edit** on the banner. See [System announcement](admin_system_settings.md#system-announcement).
