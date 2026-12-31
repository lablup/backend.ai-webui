---
navTitle: Installation
---

# Installation

You can use the WebUI in your browser, with nothing to install, or as a desktop app. They do almost the same work, but some connections work only in the desktop app, for example [SSH and SFTP](sftp_to_container.md#ssh-sftp-container) on servers that allow them only from the app.

<a id="supported-browsers"></a>

## Use it in your browser

Open the address that your administrator gave you. Your browser needs at least this version:

| Browser | Version |
|---|---|
| Chrome | 123 |
| Edge | 123 |
| Safari | 17.5 |
| Firefox | 125 |

In an older browser, a message appears instead of the WebUI. Update the browser. If you cannot, click **Use anyway**, then **Continue**, but parts of the WebUI may not work.

<a id="install-the-desktop-app"></a>

## Install the desktop app

1. Get the file. If you can log in with a browser, use [Downloads](header.md#download-the-app) in the user menu. Otherwise take the latest version from the [release page](https://github.com/lablup/backend.ai-webui/releases). If the latest app cannot log in because [your server is older](login.md#unsupported-manager-version), ask your administrator which version fits.
2. If you use the release page, pick the file for your computer. Its name starts with `backend.ai-desktop`.

   | Operating system | Name contains | File type |
   |---|---|---|
   | Windows | `win` | `.zip` |
   | macOS | `macos` | `.dmg` |
   | Linux | `linux` | `.deb` or `.zip` |

   Choose `arm64` for Apple silicon and other ARM processors, and `x64` for Intel and AMD.

3. Open the `.dmg` or `.deb` file and install the app, or unpack the `.zip` file.
4. Start **Backend.AI Desktop**. Your computer may warn that it does not know the developer. If the file came from one of the two places above, allow it in the security settings of your computer.
5. If the app asks for a **Login Endpoint**, enter the [address of the server](login.md#api-endpoint). Then [log in](login.md#log-in-to-the-webui).
