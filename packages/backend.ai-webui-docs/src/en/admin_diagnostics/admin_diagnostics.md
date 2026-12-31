---
navTitle: Diagnostics and Information
---

# Diagnostics and Information

<a id="diagnostics"></a>

## Diagnostics

Superadmins can open the **Diagnostics** page from the admin sidebar to run a set of automated health checks on the WebUI deployment. The page evaluates the browser-to-server configuration and reports any misconfiguration, so that connectivity or security problems can be identified before they affect users.

![](../images/diagnostics_page.webp)

The toolbar at the top of the page provides the following controls:

- **Show only failed items**: A toggle that hides every passing check so that only the sections containing warnings or errors remain visible.
- `Re-run Diagnostics`: Re-evaluates every check and refreshes the results.
- `Export CSV`: Available from the actions dropdown menu, this exports all diagnostic results to a CSV file named `diagnostics-YYYY-MM-DD.csv`.

:::tip
Exported CSV files include a UTF-8 BOM at the start of the file, so Microsoft Excel on non-UTF-8 systems (for example, Korean Windows using CP949) correctly recognizes the encoding and displays multi-byte characters without garbling.
:::

The diagnostics are organized into the following collapsible sections, each showing the result of its individual checks with a pass, warning, or critical severity:

- **Content Security Policy**: Verifies the Content Security Policy headers (such as `connect-src`, `frame-src`, `script-src`, and `style-src`) so that the application can reach the resources it needs.
- **Storage Proxy**: Checks the storage volume list together with the storage proxy's reachability and usage metrics.
- **Endpoint Connectivity**: Validates that the API endpoint is reachable and that a connection can be established.
- **Web Server Configuration**: Validates the web server settings — the values in **System Settings** and the remaining `config.toml` entries — including URL formatting, SSL/protocol consistency, and connection mode.
- **App Config**: Checks that the app config entries registered on the server match what the WebUI expects. **Repair App Config** registers the missing entries, corrects wrong ranks, and purges unexpected entries together with the settings saved under them.

When **Show only failed items** is enabled and every check passes, the page does not go blank: it shows a
placeholder reading `No failed items. All diagnostics passed.`, so a clean result is unmistakable.

![](../images/diagnostics_empty_state.webp)

:::tip
When troubleshooting a connection problem, enable **Show only failed items** and click `Re-run Diagnostics` first — it surfaces just the checks that need attention.
:::

<a id="detailed-information"></a>

## Detailed information

The Information page shows the details of the Backend.AI installation:

- **Core**: The Manager version and the API version.
- **Security**: Whether the default administrator account has been changed, and whether the connection
  uses SSL.
- **Component**: The components that Backend.AI uses: Docker, PostgreSQL, ETCD, and Redis.
- **License**: Whether the license is valid, with its type, licensee, key, and expiration date.

:::note
This page is only for showing current information.
:::

![](../images/information_page.webp)
