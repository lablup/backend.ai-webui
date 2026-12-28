---
navTitle: Diagnostics and Information
---

# Diagnostics and Information

Check whether the WebUI and the server are set up correctly, and look up versions and the license. Only superadmins can open these two pages. In the admin console, click **Diagnostics** or **Information** in the sidebar.

<a id="diagnostics"></a>

## Run diagnostics

The checks run when you open **Diagnostics**. Most of them also run when you sign in: a red dot on the icon in the sidebar means that something is broken, and a yellow dot is a warning. Problems in **App Config** show only on the page.

1. Open **Diagnostics**.
2. Turn on **Show only failed items**. If nothing is wrong, you see "No failed items. All diagnostics passed."
3. Read the failed item. It says what is wrong and how to fix it.
4. After you have fixed it, click **Re-run Diagnostics**.

![](images/diagnostics_page.webp)

<a id="diagnostics-sections"></a>

### What is checked

| Section | Checks |
|---|---|
| **Content Security Policy** | The browser rules of the web server let the WebUI reach the API and the proxy, and load its scripts and styles. |
| **Storage Proxy** | No storage volume is fuller than the **Storage usage warning threshold** in [System Settings](admin_system_settings.md#system-settings-diagnostics). |
| **Endpoint Connectivity** | The API address answers. |
| **Web Server Configuration** | The addresses, images, menu names and plugin paths in `config.toml` and in System Settings are valid. The API address and the proxy both use HTTPS, or both use HTTP. |
| **App Config** | The server knows the entries under which the WebUI saves its settings. Without them, settings and the theme cannot be saved. |

<a id="repair-app-config"></a>

### Repair the app config

:::danger
The repair deletes entries the WebUI does not use, together with the settings saved in them. A dialog lists them before anything is deleted.
:::

If **App Config** reports missing, unexpected or wrong entries, click **Repair App Config**. It adds what is missing and corrects what is wrong.

<a id="export-diagnostics"></a>

### Save the results

Open the menu next to **Re-run Diagnostics** and click **Export CSV**. The file contains all results, not only the failed ones.

<a id="detailed-information"></a>

## Look up versions and the license

**Information** shows data about the installation. Nothing can be changed here.

| Group | What it shows |
|---|---|
| **Core** | The versions of the manager and of its API |
| **Security** | **Uses SSL**: whether the WebUI reaches the API over HTTPS |
| **Component** | The software Backend.AI builds on: Docker, PostgreSQL, ETCD and Redis. The list is not a live check of these services. |
| **License** | Whether the license is valid, its type, licensee, key and expiration date. **Cannot Read** means that the server did not return the license. |

![](images/information_page.webp)
