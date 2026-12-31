---
navTitle: Settings & Logs
---

<a id="user-settings"></a>

# Settings & Logs

Change how the WebUI looks and behaves for you, write scripts that run in your sessions, and look at what the WebUI asked the server. Click **Preferences** in the user menu at the right end of the top bar. The **Settings & Logs** dialog opens over the page you are on.

![](images/user_settings_page.webp)

The dialog also has your [login sessions](my_account.md#login-sessions-tab), your [login history](my_account.md#login-history-tab), and your keys, which are described in [Account and Security](my_account.md#my-keypair-information).

<a id="general-tab"></a>

## Change a setting

In **General**, a change takes effect at once. Only the dialogs for your scripts and your SSH public key have a save button. Most settings apply to this browser only. **Theme**, the narrow sidebar and most experimental features follow your account.

| Setting | What it does |
|---|---|
| **Theme Mode** | Light, dark, or the same as your computer (**Follow System**) |
| **Theme** | The colors of the whole WebUI. It appears only if your administrator offers more than one theme. |
| **Enables Desktop Notifications** | Shows notifications outside the browser too. The browser asks for your permission first. |
| **Set Compact Sidebar as Default** | Starts with the narrow sidebar |
| **Language** | The language of the WebUI. Languages other than English and Korean are machine translations. |
| **Keep Login Session Information while Logout** | Desktop app only. Keeps your login information for the next start. |
| **My Keypair Information** | [Your access keys](my_account.md#my-keypair-information) |
| **SSH Keypair Management** | [Your SSH public key](my_account.md#user-ssh-keypair-management) |
| **Max Concurrent File Upload Limit** | How many files upload at the same time, from 2 to 5 |

<a id="resetting-settings-to-default"></a>

### Find or undo your changes

- To see only what you changed, select **Display Only Changes**.
- To undo one change, point at the setting. Click the gear button (**Reset**) that appears next to its name, and confirm.
- To undo all changes, click **Reset** at the top and confirm. You cannot take this back, so look at your changes first. Your scripts and keys stay as they are.

<a id="edit-bootstrap-script"></a>

## Run a script when a session starts

A bootstrap script runs once in every new session. For example, it can set your name for Git with `git config --global user.name "Your Name"`.

1. In **General**, click **Config** under **Edit Bootstrap Script**.
2. Write the script and click **Save And Close**. It applies to sessions you start from now on.

Keep it short: you cannot use the session until the script has ended. For work that takes long, use a terminal in the running session. To have Python packages in every session, [keep them in a folder](mount_vfolder.md#using-pip-with-automountfolder).

<a id="edit-user-config-script"></a>

## Use the same shell and editor settings in every session

Write your `.bashrc` and a few other settings files once and use them in all your sessions, for example to have your own command aliases. Your file replaces the default one of the session.

1. In **General**, click **Config** under **Edit User Config Script**.
2. In **User Config Script**, select the file: `.bashrc`, `.zshrc`, `.tmux.conf.local`, `.vimrc` or `.Renviron`.

   ![](images/edit_user_config_script.webp)

3. Write its content and click **Save And Close**. It applies to sessions you start from now on.

<a id="delete-a-script"></a>

### Delete a script

1. Open the script and click the trash can button.
2. Type the name of the file, or `Delete` for the bootstrap script, and confirm.

**Reset**, the arrow button next to the trash can, empties the editor after you confirm. It does not bring back the saved script. To get that back, close the dialog without saving.

<a id="experimental-features"></a>

## Try experimental features

These features are not finished. They can change or disappear. Select one under **Experimental features** in **General** to turn it on.

![](images/experimental_features.webp)

| Feature | What it adds |
|---|---|
| **AI Agents** | The **AI Agents** menu, where you chat with a model that has instructions prepared for it |
| **Import from Hugging Face** | [Bringing in a model from Hugging Face](start_from_url.md#start-from-url), if your server has model serving |
| **Session resource grid view** | A [grid view of sessions](session_page.md#session-list-view-and-refresh), colored by how busy they are |
| **Session monitor** | The [number of sessions you watch](header.md#session-monitor) in the top bar |
| **WebUI Assistant** | A chat that knows this manual, opens pages and fills in the session launcher for you to check. Connect it to a chat model when you first open it. |

<a id="logs-tab"></a>

## Read the log

**Logs** lists the requests that the WebUI sent to the server and that the server accepted. Failed requests are not in the list. When something fails in the WebUI, copy the message on the screen for your administrator. Errors inside a session are in [the log of the session](session_page.md#query-compute-session-log).

The log keeps only recent requests, in this browser. To choose its columns, click the gear button below the table.

To empty the log for good, click **Clear Logs** and type `Clear Logs`. On a shared computer, do this before you log out.
