---
navTitle: Branding
---

<a id="branding"></a>

# Branding

Give the WebUI the colors, logos and font of your organization. The theme applies to every user of your domain. Only superadmins can open this page. In the admin console, click **Branding** in the sidebar.

![](../images/branding_page.webp)

<a id="change-the-theme"></a>

## Change the theme

1. Change the [settings](#branding-settings) you want. The changes are a draft that only you see.
2. Click **Preview**. A new window opens the WebUI with your draft.
3. In the first window, click **Apply** and confirm. The theme is saved for the domain, and the page reloads.

If you leave the page before you apply, a dialog asks whether to discard the draft.

To undo a change in the draft, use the reset button of the setting, or **Reset** for all settings. Both go back to the theme that is applied now, not to the original Backend.AI theme.

<a id="theme-json"></a>

## Copy a theme as a file

With a JSON file, you can keep a copy of a theme or use it in another domain.

1. Click **JSON Config**.
2. To save the current theme, click **Export JSON**. To load a file, click **Import JSON**.
3. After an import, click **OK**. The theme becomes your draft.
4. Click **Apply** on the page to save it for the domain.

Before a larger change, export the theme, so that you can go back to it.

<a id="branding-settings"></a>

## Settings

Colors and logos have separate values for light mode and dark mode.

| Group | Setting | What it changes |
|---|---|---|
| **Theme** | **Primary Color** | Main buttons, highlighted text and the logo area |
| | **Header Background Color** | The top bar, except the logo area |
| | **Link Color**, **Info Color**, **Error Color**, **Success Color** | Links, notes, errors and dangerous actions, success messages |
| **Logo CI** | **Logo Size** | The logo in the sidebar. 180 × 30 pixels is recommended, 180 × 60 is the maximum. |
| | **Light Mode Logo**, **Dark Mode Logo** | The logo in the sidebar |
| | **Collapsed Sider Logo Size** | The logo in the collapsed sidebar. 35 × 35 pixels is recommended, 74 × 60 is the maximum. |
| | **Collapsed Sider Logo (light mode)**, **Collapsed Sider Logo (dark mode)** | The logo in the collapsed sidebar |
| **Detail Logo CI** | **Login Logo Size**, **Login Logo (light mode)**, **Login Logo (dark mode)** | The logo on the sign-in page |
| | **About Backend.AI Modal Logo Size**, **About Backend.AI Modal Logo (light mode)**, **About Backend.AI Modal Logo (dark mode)** | The logo in the **About Backend.AI** dialog |
| **Font** | **Font Family** | The font of the WebUI. Users see it only if it is installed on their computer. |

For a logo, enter the path or address of an image, or click **Create path from image** and select a file of up to 2 MB. An empty logo under **Detail Logo CI** uses the logo from **Logo CI**.
