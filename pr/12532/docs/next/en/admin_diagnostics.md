---
navTitle: Diagnostics and Information
---

# Diagnostics and Information

Check whether the WebUI and the server are set up correctly, and look up versions and the license. Only superadmins can open these two pages. In the admin console, click **Diagnostics** or **Information** in the sidebar.

<a id="diagnostics"></a>

## Run diagnostics

The checks run when you open **Diagnostics**. Most of them also run when you log in. The icon in the sidebar then shows the result: a red dot means that something is broken, a yellow dot is a warning. Problems in **App Config** show only on the page.

1. Open **Diagnostics**.
2. Turn on **Show only failed items**. Warnings and blue notes are shown too. A blue note is only information. If there is nothing to show, you see "No failed items. All diagnostics passed."
3. Read the failed item. It says what is wrong and how to fix it.
4. After you have fixed it, click **Re-run Diagnostics**.

![](images/diagnostics_page.webp)

<a id="diagnostics-sections"></a>

### What is checked

| Section | Checks |
|---|---|
| **Content Security Policy** | The browser rules of the web server let the WebUI reach the API and the proxy, and load its scripts and styles. |
| **Storage Proxy** | The usage of every storage volume is below the **Storage usage warning threshold** in [System Settings](admin_system_settings.md#system-settings-diagnostics). |
| **Endpoint Connectivity** | The API address answers. |
| **Web Server Configuration** | The addresses, container images, menu names and plugin paths in `config.toml` and in System Settings are valid. The API address and the WebSocket proxy (`wsproxy.proxyURL`) both use HTTPS, or both use HTTP. |
| **App Config** | The entries in which the WebUI keeps its settings and the theme are registered on the server. Without them, neither can be saved. |

The web server creates `config.toml` from its own configuration file, which is `webserver.conf` unless your installation uses another name. To correct a value from `config.toml`, change it in the configuration file of the web server, where its name can be different, and restart the web server. Correct a value from System Settings in [System Settings](admin_system_settings.md#system-settings). If you do not run the web server yourself, ask whoever does.

<a id="repair-app-config"></a>

### Repair the app config

:::danger
The repair deletes entries the WebUI does not use, together with the settings saved in them. A dialog lists them before anything is deleted. The WebUI cannot save them first, so if you do not know an entry in the list, cancel and ask whoever runs the server.
:::

If **App Config** reports missing, unexpected or wrong entries, click **Repair App Config**. It adds the missing entries, corrects the wrong ones, and deletes the unexpected ones.

<a id="export-diagnostics"></a>

### Save the results

Open the menu next to **Re-run Diagnostics** and click **Export CSV**. The file contains all results, not only the failed ones.

<a id="detailed-information"></a>

## Look up versions and the license

**Information** shows data about the installation.

| Group | What it shows |
|---|---|
| **Core** | The versions of the manager and of its API |
| **Security** | **Uses SSL**: whether the WebUI reaches the API over HTTPS |
| **Component** | The software Backend.AI builds on: Docker, PostgreSQL, ETCD and Redis. The list is not a live check of these services. |
| **License** | Whether the license is valid, its type, licensee, key and expiration date. **Cannot Read** means that the server did not return the license, not that the license has expired. |

![](images/information_page.webp)
