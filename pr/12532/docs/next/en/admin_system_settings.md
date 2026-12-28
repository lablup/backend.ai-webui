---
navTitle: System Settings
---

<a id="system-settings"></a>

# System settings

Select **System Settings** from the admin sidebar menu to manage how the WebUI behaves for
everyone on the server. The page has two tabs: **System Settings** and **Configurations**.

On the **System Settings** tab, superadmins set the options the WebUI offers to every user in
the domain, such as the available sign-in options, session creation options, and sidebar menus.
A value you change is saved right away and applies to every user; **Reset** deletes every value
saved for the domain, returning each setting to its default. **JSON Config** shows the current
settings as JSON, and can export them to a file or import one.

![](images/system_settings_page.webp)

On the **Configurations** tab, you can see main settings of Backend.AI server.
Currently, it provides several controls which can change and list settings.

You can change image auto install and update rule by selecting one option from
`Digest`, `Tag`, `None`. `Digest` is kind of checksum for the image which
verifies integrity of the image and also enhances efficiency in downloading images
by reusing duplicated layers. `Tag` is only for developing option since it does not
guarantee the Integrity of the image.

:::note
Don't change rule selection unless you completely understand the meaning of each rule.
:::

![](images/system_setting_about_image.webp)

The **Configurations** tab also shows which accelerator plugins are installed. The rows under **Plugins** and **Enterprise Features** are read-only: a row is checked when the manager reports the matching resource slot, which means the corresponding plugin is installed.

- **Plugins**: **Open Source CUDA GPU support**, **ROCm GPU support**
- **Enterprise Features**: **Fractional GPU**, **TPU**, **IPU**, **ATOM**, **ATOM+ Support**, **ATOM Max Support**, **Rebel100**, **Gaudi 2 Support**, **Warboy**, **RNGD**, **Hyperaccel LPU**, **Tenstorrent n300**, **Intel XPU Support**, **Intel Fractional XPU**

Backend.AI supports a wide range of AI accelerators across multiple vendors:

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

![](images/system_setting_about_scaling_plugins.webp)

The **SSO Providers** section configures the manager's SSO plugins. Click **Config** on
**OpenID Connect** to set up sign-in through an OpenID Connect identity provider such as
Keycloak, Microsoft Entra ID, or Okta: the provider's discovery URL or its individual
endpoints, the client credentials, the WebUI address users return to after signing in, the
token signing secret, and a provider group mapping that assigns signed-in users to a domain
and project. The sign-in buttons shown on the login page are set separately on the
**System Settings** tab.

![](images/openid_connect_setting_modal.webp)

When a user launches a multi-node cluster session, Backend.AI will dynamically create an overlay network to support
private inter-node communication. Admins can set the value of the Maximum
Transmission Unit (MTU) for the overlay network, if it is certain that the value
will enhance the network speed.

![=360px](images/overlay_network_setting_dialog.webp)

:::note
For more information about Backend.AI Cluster session, please refer to
[Backend.AI Cluster Compute Session](cluster_session.md#backendai-cluster-compute-session) section.
:::

You can edit the configuration per job scheduler by clicking the Scheduler's config button.
The values in the scheduler setting are the defaults to use when there is no scheduler
setting in each [resource group](admin_resources.md#scheduling-methods). If there is a resource
group-specific setting, this value will be ignored.

Currently supported scheduling methods include `FIFO`, `LIFO`, `DRF`, and `Fair Share`.
Each method of scheduling is exactly the same as the [scheduling methods](admin_resources.md#scheduling-methods) above.
Scheduler options include session creation retries. Session creation retries refers to the number
of retries to create a session if it fails. If the session cannot be created within the trials,
the request will be ignored and Backend.AI will process the next request. Currently, changes are
only possible when the scheduler is FIFO.

![=360px](images/system_setting_dialog_scheduler_settings.webp)

:::note
We will continue to add broader range of setting controls.
:::

:::note
System settings are default settings. If resource group has certain value,
then it overrides configured value in system settings.
:::
