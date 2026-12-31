---
navTitle: User Settings
---

<a id="user-settings"></a>

# User Settings

The User Settings dialog allows you to customize your Backend.AI WebUI
experience. You can open it by clicking the person icon at the top right and
selecting the Preferences menu; it opens over the page you are on, so closing
it puts you back where you were. From here, you can configure preferences such as theme mode,
language, desktop notifications, SSH keypair management, shell scripts, and
experimental features. You can also review the client-side logs, the login
sessions currently signed in to your account, and your login history.

![=175px](../images/preferences.webp)

The dialog is organized into four categories, listed down its left side:
**General**, **Logs**, **Login Sessions**, and **Login History**. On a narrow
screen the list fills the dialog and selecting a category opens it, with a back
button to return to the list.

<a id="general-tab"></a>

## General

![](../images/user_settings_page.webp)

The General category contains all preference settings organized into groups:
**Preferences**, **Shell Environments**, and **Experimental features**. Every
group is listed one after another; use the search bar to narrow the list down
to the setting you are looking for.

### Searching and filtering settings

At the top of the settings area, you can use the **search bar** to quickly find
a specific setting by name. Type a keyword, and only matching settings will be
displayed.

You can also check the **Display Only Changes** checkbox to filter the list
and show only settings that have been modified from their default values. This
is useful for reviewing all customizations you have made at a glance.

### Resetting settings to default

To restore all settings to their default values, click the **Reset** button at
the top of the settings area. A confirmation dialog appears before the reset is
applied, warning you that the action cannot be undone.

Each individual setting also has its own reset button (displayed when the value
differs from the default), allowing you to reset a single setting without
affecting others.

### Theme mode

Select the display mode for the WebUI. You can choose from:

- **Follow System**: Automatically matches your operating system's light or dark
  mode setting.
- **Light Mode**: Always use the light theme.
- **Dark Mode**: Always use the dark theme.

### Theme

A theme is a color family that Backend.AI applies across the whole WebUI, in
both light and dark mode. When theme selection is available, the **Theme**
setting lets you pick one of the built-in themes that ship with the product:

- **Default**: The standard look, built from the colors configured for your
  installation.
- **Stained**
- **Glass**
- **Reverie**
- **Bliss**

The selected theme is applied immediately, and the choice is remembered for your
account. Click the setting's reset button to go back to **Default**.

![](../images/user_settings_theme.webp)

:::note
The **Theme** setting appears only when your administrator has enabled theme
customization and more than one theme is available for your installation. The
set of themes offered can therefore differ from the list above.
:::

### Enables desktop notifications

Enables or disables the desktop notification feature. When turned on, Backend.AI
uses the operating system's notification system in addition to in-app
notifications. Turning this off does not affect notifications within the web UI.
Depending on the operating system, notification permissions may need to be
enabled in system settings.

### Set compact sidebar as default

When this option is on, the left sidebar will be shown in a compact form
(narrower width). The change is applied immediately. The `[` shortcut key
also switches the sidebar width while no dialog is open and no input field is
focused.

### Language

Set the interface language. The language selector is a searchable dropdown that
lists 20 languages: English, 한국어 (Korean), brasileiro (Brazilian Portuguese),
简体中文 (Simplified Chinese), 繁體中文 (Traditional Chinese), Français (French),
Suomalainen (Finnish), Deutsch (German), Ελληνική (Greek),
Bahasa Indonesia (Indonesian), Italiano (Italian), 日本語 (Japanese),
Монгол (Mongolian), Polski (Polish), Português (Portuguese), русский (Russian),
Español (Spanish), ภาษาไทย (Thai), Türkçe (Turkish), and
Tiếng Việt (Vietnamese). You can type in the dropdown to filter and quickly
find a language.

The language that matches your browser's default is indicated with a "(Default)"
label next to its name. Languages other than English and Korean are provided via
machine translation. Some UI items may not update their language before the page
is refreshed.

:::note
Some translated items may be marked as `__NOT_TRANSLATED__`, which
indicates the item is not yet translated for that language. Since Backend.AI
WebUI is open sourced, anyone willing to help improve translations
can contribute: https://github.com/lablup/backend.ai-webui.
:::

### Keep login session information while logout

:::note
This setting is only available in the Electron (desktop) app.
:::

When enabled, the WebUI app preserves your current login session information
for the next app launch. If the option is turned off, login information will be
cleared each time you log out.

### Automatic update check

A notification window pops up when a new WebUI version is detected. It works
only in an environment where Internet access is available. If the feature is
automatically disabled, clicking the toggle again will resume update checks.

### Max concurrent file upload limit

Limits the number of files that can be uploaded simultaneously through the
File Explorer. You can select a value between 2 and 5. The default value is 2.

### Edit bootstrap script

If you want to execute a one-time script just after your compute session
starts, write down the contents here.

![](../images/edit_bootstrap_script.webp)

:::note
The compute session will remain in the `PREPARING` status until the bootstrap
script finishes its execution. Since you cannot use the session until it
is `RUNNING`, if the script contains long-running tasks, it might be
better to remove them from the bootstrap script and run them in a terminal
app.
:::

### Edit user config script

You can write config scripts to replace the default ones in a compute
session. Files like `.bashrc`, `.tmux.conf.local`, `.vimrc`, etc. can be
customized. The scripts are saved for each user and can be used when certain
automation tasks are required. For example, you can modify the `.bashrc`
script to register your command aliases or specify that certain files are always
downloaded to a specific location.

Use the drop-down menu at the top to select the type of script you want to write
(`.bashrc`, `.zshrc`, `.tmux.conf.local`, `.vimrc`, or `.Renviron`) and then
write the content. Click `Save And Close` to save the script and close the
dialog, or open the arrow next to it and select `Save Without Close` to save
while keeping the dialog open. The buttons on the left of the dialog delete the
script or reset your unsaved changes.

![](../images/edit_user_config_script.webp)

<a id="experimental-features"></a>

### Experimental features

Access new experimental features early -- these may change or be removed in
future updates. Each feature is turned on with its **Enabled** checkbox.

![](../images/experimental_features.webp)

- **AI Agents**: Adds the **AI Agents** menu to the sidebar.
- **Import from Hugging Face**: Adds an **Import Hugging Face Model** tab to the
  dialog opened by the Dashboard's **Start From URL** card, so you can import a
  model from Hugging Face directly into a model folder. The tab appears only
  when model deployment is also available in your installation.
- **Session resource grid view**: Adds a **View mode** toggle -- **Table** or
  **Grid** -- above the session list on the Sessions page, on the
  **Sessions** page of the admin console, and on the **Sessions** tab of the **Agent Info** drawer on
  the Resources page. **Grid** replaces the table with one cell per session,
  colored by the session's live resource utilization. The toggle appears only
  while this feature is enabled; for the grid's own controls, see
  [Session List View](#session-list-view-and-refresh).
- **Session monitor**: Shows the number of sessions you watch in the top bar,
  on every page. For details, see the [Session monitor](#session-monitor)
  section.
- **WebUI Assistant**: Adds a chat panel button to the top bar that guides you
  through using the WebUI, based on this user manual. The first time you open
  the panel, you connect it to a chat model deployment or to an
  OpenAI-compatible endpoint. The chat assistant goes beyond guidance and can
  act on the WebUI directly. It opens the page you ask for and fills in the
  session launcher in advance so that you can check it before launching. When
  it proposes a dashboard layout, it first previews it on the board before
  anything is actually applied.

<a id="logs-tab"></a>

## Logs

Displays detailed information of various logs recorded on the client side. Open
this category to find out more about errors that occurred.
You can search and filter the logs, and refresh the list. To delete all logs,
click the **Clear Logs** button at the top right. Sensitive values such as
passwords and tokens are masked, so you may see `********` in the
**Request Url** and **Parameters** columns.

![](../images/user_log.webp)

:::note
If you only have one page logged in, clicking the **Refresh** button may not
seem to work properly. The log is a collection of requests to the server and
responses from the server, and the page behind this dialog sends none while
you are reading them. To check that logs are being stacked properly, close the
dialog, do something on another page, and open **Logs** again.
:::

Clicking **Clear Logs** opens a confirmation dialog. Type **Clear Logs** into
the confirmation field to enable the **Delete** button, then click **Delete**.

![=520px](../images/clear_logs_confirm.webp)

:::danger
Clearing the logs is **irreversible** — deleted logs cannot be restored.
:::

If you want to hide or show certain columns, click the gear icon at the bottom
right of the table. A dialog will appear where you can select the columns you
want to see.

![=420px](../images/logs_table_setting.webp)
