---
navTitle: System Settings
---

<a id="system-settings"></a>

# System Settings

Choose what the WebUI offers to the users of your domain: ways to log in, limits for new sessions, menus, downloads. Only superadmins can open this page. In the admin console, click **System Settings** in the sidebar.

The page has two tabs. **System Settings** holds the options of the WebUI and is saved per domain. You change the values of the current domain, which is the domain of your account. To change another domain, open the WebUI address of that domain and log in with a superadmin account of that domain. Each web server accepts only the accounts of one domain. **Configurations** holds [settings of the Backend.AI server](#server-configuration).

![](images/system_settings_page.webp)

<a id="change-a-system-setting"></a>

## Change a setting

1. On the **System Settings** tab, find the setting. The search box looks in names and descriptions.
2. Change the value. A switch or a selection is saved at once. A number or a text is saved when you press `Enter` or leave the field.

You see the change right away. Other users of the domain get it the next time they load the page. Changes to plugins show only after the page is loaded again, for you too.

If a value cannot be saved, it goes back to the previous one and a message appears.

In an installation with several domains, everything that shows before login follows one domain: the one named by `general.apiDomainName` in `config.toml`. This covers the **Sign-in** and **Plugins** groups and the two settings for the user manual. The web server creates `config.toml` from its own configuration, so ask whoever runs the web server to change a value in it.

<a id="reset-system-settings"></a>

## Reset settings

:::warning
**Reset** deletes every value saved for the domain. To be able to go back, export the settings first. The system announcement is kept.
:::

- To reset one setting, move the pointer over it, click the gear icon next to its name (**Reset**), and confirm.
- To see what differs from the defaults, select **Display Only Changes**.
- To reset everything, click **Reset**, type the confirmation text, and confirm.

<a id="system-settings-json"></a>

## Export or import settings

1. Click **JSON Config**. The dialog shows the current values as JSON.
2. To keep a copy, click **Export JSON**. To load a file of up to 1 MB, click **Import JSON**.
3. To save what the dialog shows, click **Apply**.

A setting that is not in the JSON keeps its value. Entries the WebUI does not know are left out and listed. If a value is not valid, nothing is applied, and the dialog shows which one it is.

<a id="system-settings-reference"></a>

## Settings

"Default" is the value while nothing is saved.

<a id="system-settings-sign-in"></a>

### Sign-in

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Automatic sign-out** | Users who close the last WebUI tab have to log in again. Reloading the page does not log them out. | On, off | Off |
| **API key sign-in** | Adds a choice between **Session** and **API** to the login form. **API** stays unavailable while `general.apiEndpoint` is set in `config.toml`. | On, off | Off |
| **Password reset** | Adds a link to the login form that sends a password change email. Needs a manager plugin. | On, off | Off |
| **Auto-approve sign-ups** | On: anyone can sign up. Off: signing up needs an invitation token. The sign-up link itself is turned on with `general.signupSupport` in `config.toml`. | On, off | Off |
| **Account switch on SSO sign-in to an external service** | When users confirm logging in to another service with their Backend.AI account, they can choose a different account. | On, off | On |
| **SSO sign-in** | Shows the SSO buttons on the login form. Needs a manager plugin; for OpenID, see [how to set it up](#set-up-openid-connect). | SAML, OpenID | None |
| **SSO OpenID button label** | The name in the button "Login with …". | Text | Empty: "OpenID" |

<a id="system-settings-session"></a>

### Session settings

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Default session image** | The image selected when the session launcher opens. | Image name | Empty: the first image in the list |
| **Custom image** | Adds a field where users type an image name. | On, off | Off |
| **Custom resource allocation** | Off: users can choose [resource presets](admin_environments.md#manage-resource-preset) only. | On, off | On |
| **Enable container commit** | Owners can save a running session as an image. | On, off | Off |
| **Maximum preopen ports** | The number of preopen ports a session can have. With 0, the launcher accepts none. | 0 to 100 | 10 |
| **Maximum CPU cores per session** | The upper end of the CPU field. | Whole number, 1 or more | 64 |
| **Maximum memory per session** | The upper end of the memory field. | 1 GiB to 300 PiB | 64 GiB |
| **Maximum shared memory per session** | The upper end of the shared memory field. | A size, or **Unlimited** | **Unlimited** |
| **Maximum CUDA GPUs per session** | The upper end of the CUDA GPU field. It also applies to accelerators that have no setting of their own. | Whole number | 16 |
| **Maximum fGPUs per session** | The same for fractional GPUs. | Number, decimals allowed | 16 |
| **Maximum ROCm GPUs per session** | The same for ROCm GPUs. | Whole number | 10 |
| **Maximum TPUs per session**, **Maximum IPUs per session**, **Maximum ATOM devices per session**, **Maximum ATOM+ devices per session**, **Maximum Gaudi 2 devices per session**, **Maximum Warboy devices per session**, **Maximum RNGD devices per session** | The same for each accelerator. | Whole number | 8 |
| **Maximum Hyperaccel LPU devices per session** | The same for Hyperaccel LPU. | Whole number | Empty: the CUDA GPU maximum |
| **Show non-installed images** | Lists every registered image, not only those installed on an agent. | On, off | Off |

The maximums limit the fields in the WebUI. Keypair, project and resource group limits apply as well, and the lowest one counts.

For an accelerator, enter 1 or more. With 0, the limit is 8. To keep users from an accelerator, use a [resource policy](admin_resource_policies.md#manage-resource-policy).

<a id="system-settings-app-launcher"></a>

### App launcher

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Public app access** | Adds **Open app to public** to the app launcher, with a field for allowed client IP addresses. The desktop app does not show it. | On, off | Off |
| **Preferred port** | Adds **Try preferred port** to the app launcher. | On, off | Off |
| **Show TCP apps** | Lists TCP apps such as SSH/SFTP. The desktop app always lists them. | On, off | Off |

<a id="system-settings-images"></a>

### Images

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Default import environment** | The image for notebooks, repositories and Hugging Face models that users import. | Image name | `cr.backend.ai/multiarch/python:3.9-ubuntu20.04` |
| **System SSH image** | The image of the SFTP session that a storage folder opens. | Image name | Empty: the first installed system image |
| **Default file browser image** | The image of the file browser session that a storage folder opens. | Image name | Empty: the first installed image with a file browser |

If the setting is empty and no suitable image is installed, the SFTP button or the file browser button of the folder is disabled.

<a id="system-settings-data"></a>

### Data

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Show file sizes in the folder explorer** | Shows the size of folders. File sizes always show. | On, off | Off |
| **Enable model folders** | Offers **Models** in the folder type filter and the usage mode when a repository is imported. | On, off | On |
| **Single upload file size** | A selection that holds a larger file is not uploaded. | 1 MiB to 100 GiB, or **Use the server limit** | **Use the server limit** |
| **Upload chunk size** | The size of the pieces a file is sent in. **Automatic** uses 15 to 200 MiB, more for larger files. | 1 MiB to 1 GiB, or **Automatic** | **Automatic** |

The server limit is the maximum upload size of the storage proxy, 100 GiB unless it was changed.

<a id="system-settings-deployments"></a>

### Deployments

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Custom model definition file path** | Shows **Model Definition File Path** when a revision is added. Off: the server's default path is used. | On, off | On |

<a id="system-settings-menu"></a>

### Menu

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Hide menus** | Removes the selected menus and blocks their pages, for every role. Dashboard panels that belong to them disappear too. | Menus of users, project admins and admins | None |
| **Disable menus** | The selected menus stay visible but cannot be clicked. The pages still open by their address. Dashboard panels that belong to these menus disappear. | The same menus | None |
| **Hide agents** | Removes the **Agent Summary** menu and the choice of an agent for a new session. Users who are not superadmins no longer see agents in the session list and on the dashboard. | On, off | On |
| **Show agent network usage** | Shows network traffic in the agent list and in agent details. | On, off | On |
| **Enable Reservoir** | Shows the [**Reservoir**](admin_reservoir.md#reservoir) menu to superadmins. | On, off | Off |
| **FastTrack URL** | Shows a **FastTrack** menu that opens this address in a new tab. | URL | Empty: no menu |
| **User manual URL** | The site the help button opens. An empty field hides the button. | URL | `https://webui.docs.backend.ai` |
| **Open the address as entered** | On: the help button always opens exactly the address above, for example a PDF. **WebUI Assistant** then cannot use the manual. | On, off | Off |
| **Hide links to external sites** | Removes the **Docs** links next to runtime parameters. | On, off | Off |

**System Settings** is not in the list of menus, so you cannot lock yourself out. If you hide **Configurations**, that tab disappears from this page.

A copy of the manual on your own server needs the same layout as the original, `<address>/<version>/<language>/`. If the address is not a valid `http` or `https` URL, or if it contains a user name or password, the help button opens the original manual.

<a id="system-settings-downloads"></a>

### Downloads

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Show desktop app downloads** | Shows the desktop app in **Downloads** in the user menu. | On, off | On |
| **Desktop app download URL** | Where the desktop app files are. | URL | The WebUI releases on GitHub |
| **Show CLI downloads** | Shows the command-line client in **Downloads**. | On, off | On |
| **CLI download URL** | Where the command-line client files are. | URL | The latest Backend.AI release on GitHub |

If both are off, **Downloads** leaves the user menu. To go back to GitHub after entering an address, [reset the setting](#reset-system-settings). If you only empty the field, no address is set.

Files on your own server need these names under the address:

- Desktop app: `/v<version>/backend.ai-desktop-<version>-<os>-<arch>.<extension>`. `<version>` is the version of the WebUI, `<os>` is `linux`, `macos` or `win`, and `<arch>` is `arm64` or `x64`. `<extension>` is `dmg` for macOS and `zip` for the others.
- Command-line client: `/backendai-client-<os>-<arch>`, for `linux-x86_64`, `linux-aarch64` and `macos-aarch64`.

<a id="system-settings-account"></a>

### Account

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Mask user information** | Hides the logged-in user's own name and email address except the first two characters and the mail domain. Other people's names in admin lists stay readable. | On, off | Off |
| **Leaving the service** | Shows **Leave Service** at the bottom of the sidebar. Needs a manager plugin. | On, off | Off |
| **Theme customization** | Users can choose a **Theme** in their settings, if the installed theme offers more than one. Light and dark mode are always available. | On, off | Off |
| **Enable login session extension** | Shows the time left until logout in the top bar, with a button to extend it, if the server supports it. | On, off | Off |

<a id="system-settings-diagnostics"></a>

### Diagnostics

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Storage usage warning threshold** | From this usage on, [**Diagnostics**](#diagnostics) warns about a storage volume. | 0 to 100 % | 90 % |

<a id="system-settings-plugins"></a>

### Plugins

| Setting | What it does | Values | Default |
|---|---|---|---|
| **Login plugin path** | A plugin for the login page. | One path | Empty |
| **Page plugin paths** | Plugins that add pages to the menu. | Paths, separated by commas | Empty |

The WebUI loads a plugin from `<WebUI address>/dist/plugins/<path>.js`. This is a web address, not a folder at the root of the server's disk. Enter only the path, without `.js`. Letters, digits, `-` and `_` are allowed, and `/` between folders. A path that breaks this rule is marked and not saved.

<a id="system-announcement"></a>

## Publish an announcement

An announcement is a banner at the top of every page, for example about planned maintenance. Every user of the domain sees it.

1. On the **System Settings** tab, go to **System announcement** and click **Edit Announcement**. If a banner is already published, you can also edit it from the banner.
2. In **Title**, enter one line of plain text. The banner always shows it.
3. If you need more text, write it in **Message** in Markdown. Readers see it when they expand the banner. **Preview** shows the result as you type.
4. Click **Publish**. Other users see the banner after they reload the page.

![](images/announcement_edit_modal.webp)

To prepare a text without showing it, open the menu next to **Publish** and click **Save as Draft**. If the announcement was already published, this takes the banner down.

To remove the announcement, click **Delete** and confirm. A reader who closes the banner does not see it again until they open a new browser tab or you change the announcement.

<a id="server-configuration"></a>

## Change server settings

The **Configurations** tab applies to the whole Backend.AI server, not to one domain.

<a id="image-update-rule"></a>

### Choose when agents download images

In **Image auto install / update rule**, select when an agent downloads the image of a session that is about to start.

| Value | The agent downloads the image |
|---|---|
| **Digest** (default) | If it is missing, or if it differs from the registered one. |
| **Tag** | Only if no image with that name is there. An image that changed under the same name is not updated. |
| **None** | Never. If the image is missing, the session does not start. |

![](images/system_setting_about_image.webp)

<a id="overlay-network-mtu"></a>

### Set the MTU of the overlay network

Sessions on several nodes talk to each other over an overlay network. See [cluster sessions](cluster_session.md#backendai-cluster-compute-session). Change the MTU only if you know the value your network supports.

1. Next to **Overlay Network**, click **Config**.
2. Enter the **MTU**, up to 15000, or select **Unset** to leave it to the server.
3. Click **Save**.

![=360px](images/overlay_network_setting_dialog.webp)

<a id="scheduler-default-options"></a>

### Session creation retries

This dialog saves a number of retries for each scheduler. The server keeps the number but does not use it to decide when a session is tried again. The number that counts is set in **Default Session Options** > **Handler Options** of the [resource group](admin_resources.md#manage-resource-group). After that many failed tries, a waiting session gets a lower priority, so that it does not block the others. A new resource group starts with 5. If the field is empty (**Unlimited**), the number of tries has no limit and the priority stays the same.

1. Next to **Scheduler**, click **Config**.
2. Select the scheduler: **FIFO**, **LIFO**, **DRF** or **Fair Share**. This does not change which scheduler a resource group uses.
3. In **Session creation retries**, enter a number, or select **Unset** to remove the value. For schedulers other than **FIFO**, only **Unset** can be saved.
4. Click **Save**.

![=360px](images/system_setting_dialog_scheduler_settings.webp)

<a id="set-up-openid-connect"></a>

### Set up login with OpenID Connect

Users can log in through an identity provider such as Keycloak, Microsoft Entra ID or Okta. The OpenID Connect plugin must be installed and enabled on the manager. If you do not know whether it is, ask whoever runs the manager.

1. At your provider, register `<WebUI address>/func/openid/redirect` as a redirect URI. Have the provider include the `groups` claim in the ID token.
2. Under **SSO Providers**, next to **OpenID Connect**, click **Config**.
3. In **Discovery URL (well-known)**, enter the complete discovery address of your provider, for example `https://<provider>/.well-known/openid-configuration`. Without it, fill in the issuer and the endpoints below.
4. Enter the **Client ID** and choose the **Client Authentication**: a client secret, or a private key with its certificate.
5. In **WebUI Address**, enter the address users return to after they log in.
6. In **Allowed Redirect Hosts**, list the hosts users may return to besides the one in **WebUI Address**. Register `/func/openid/redirect` on each of these hosts at your provider too. If the field is empty, any host is accepted. To accept only the host in **WebUI Address**, enter that host here.
7. Enter a **Token Signing Secret**: a long random text that you make up. It signs the token the manager issues after the login.
8. In **Provider Group Mapping**, assign each provider group to a domain and a project. The first row that matches a user counts. A user who is in none of the groups cannot log in with OpenID Connect.
9. Click **Save**.
10. Restart the manager. This is needed after the first setup and after a change of the provider's endpoints.
11. On the **System Settings** tab, select **OpenID** in **SSO sign-in**. This shows the button on the login page.

![](images/openid_connect_setting_modal.webp)

<a id="installed-accelerator-plugins"></a>

### Check which accelerators are supported

**Plugins** and **Enterprise Features** list the kinds of accelerators the WebUI knows. A row is checked when the manager reports that accelerator, which means its plugin is installed. You cannot change these rows here.

![](images/system_setting_about_scaling_plugins.webp)

Backend.AI supports accelerators from these vendors:

- **NVIDIA**
  - Spark (GB10)
  - Blackwell (B300, B200, RTX PRO 6000, etc.)
  - Hopper (H200, H100 NVL, etc.)
  - Grace Superchip (GB300, GB200, GH200, etc.)
  - Turing (Titan RTX, RTX 8000, T4)
  - Ampere (A100, A40, A10, etc.)
  - Ada Lovelace (L40S, L4)
  - Jetson (TX, Xavier, Orin, Thor, etc.)
- **Intel**
  - Gaudi 3
  - Gaudi 2
  - Gaudi 1
  - Arc
- **AMD**
  - Instinct MI Series (including MI300X)
  - MI300A
  - MI250
- **Rebellions**
  - ATOM Max
  - ATOM+
  - REBEL
- **FuriosaAI**
  - RNGD
- **Tenstorrent**
  - Wormhole n150s
  - Wormhole n300s
- **Google**
  - TPU v7 (Ironwood)
  - Coral TPU v5p
  - Coral TPU v5e
  - TPU v4
- **Graphcore**
  - C600 IPU
  - Bow IPU
- **HyperAccel**
  - LPU
- **Groq**
  - LPU
- **Cerebras**
  - WSE-3
