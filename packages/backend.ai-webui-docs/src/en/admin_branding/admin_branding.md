---
navTitle: Branding
---

<a id="branding"></a>

# Branding

Give the WebUI the colors, logos and font of your organization. The theme applies to every user of the current domain, which is the domain of your account. Only superadmins can open this page. In the admin console, click **Branding** in the sidebar.

![](../images/branding_page.webp)

<a id="change-the-theme"></a>

## Change the theme

Before a larger change, keep a copy of the theme: click **JSON Config**, then **Export JSON**.

1. Change the [settings](#branding-settings) you want. The changes are a draft that only you see.
2. Click **Preview**. A new tab opens the admin console with your draft. To see the colors that users see, click **Switch to User Console** in the user menu of that tab.
3. In the first tab, click **Apply** and confirm. The theme is saved for the domain, and the page reloads. Other users get it the next time they load the page.

If you leave the page before you apply, a dialog asks whether to discard the draft.

To undo a change in the draft, move the pointer over the setting and click the gear icon next to its name (**Reset**). For all settings, click **Reset** at the top of the page. Both go back to the theme that is applied now, not to the original theme. To get the original back, open `<WebUI address>/resources/theme.json` in the browser, save it as a file, and [load that file](#theme-json).

<a id="theme-json"></a>

## Load a theme from a file

You can go back to an exported theme later, or use it in another domain. For another domain, first open the WebUI address of that domain and log in with a superadmin account of that domain.

1. Click **JSON Config**.
2. Click **Import JSON** and select the file.
3. Click **OK**. The theme becomes your draft.
4. Click **Apply** on the page to save it for the domain.

<a id="branding-settings"></a>

## Settings

Colors and logos have separate values for light mode and dark mode.

| Group | Setting | What it changes |
|---|---|---|
| **Theme** | **Primary Color** | In the user console: main buttons, highlighted text and the logo area at the top of the sidebar |
| | **Header Background Color** | The top bar of the user console, except the logo area |
| | **Link Color** | Links |
| | **Info Color** | Notes. In the admin console also the main buttons, links, icons and the logo area |
| | **Error Color** | Errors and dangerous actions |
| | **Success Color** | Success messages |
| **Logo CI** | **Logo Size** | The size of the logo in the sidebar, as it shows on the screen. An image with other proportions can look distorted. 180 × 30 pixels is recommended, 180 × 60 is the maximum. |
| | **Light Mode Logo**, **Dark Mode Logo** | The logo in the sidebar |
| | **Collapsed Sider Logo Size** | The size of the logo in the collapsed sidebar. 35 × 35 pixels is recommended, 74 × 60 is the maximum. |
| | **Collapsed Sider Logo (light mode)**, **Collapsed Sider Logo (dark mode)** | The logo in the collapsed sidebar |
| **Detail Logo CI** | **Login Logo Size**, **Login Logo (light mode)**, **Login Logo (dark mode)** | The logo on the login page |
| | **About Backend.AI Modal Logo Size**, **About Backend.AI Modal Logo (light mode)**, **About Backend.AI Modal Logo (dark mode)** | The logo in the **About Backend.AI** dialog |
| **Font** | **Font Family** | The font of the WebUI. Users see it only if it is installed on their computer. |

For a logo, enter the address of an image or its path on the web server. An example of a path is `/manifest/backend.ai-webui-white.svg`. If you cannot put a file on the web server, click **Create path from image** and select a file of up to 2 MB. If a logo under **Detail Logo CI** is empty, the sidebar logo of the other mode is used: **Dark Mode Logo** in light mode, and **Light Mode Logo** in dark mode. If that logo is hard to read there, fill in the empty one.
