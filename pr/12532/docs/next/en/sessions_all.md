---
navTitle: Start a New Session
---

# Start a new session

A compute session is a container that runs your code with the CPU, memory and accelerators you choose. Files you save outside a mounted folder are deleted when the session ends, so [mount a folder](#data-and-storage) for everything you want to keep.

<a id="start-a-new-session"></a>
<a id="create_session"></a>

## Start a session

1. On the **Sessions** page, click **Start Session**. **Start new session** opens.
2. In **Session Type**, choose **Interactive** or **Batch**.
3. Click **Next** and fill in the other steps. To use the default values instead, click **Skip to review**.
4. In **Confirm and Launch**, check the settings. To change a card, click **Edit** on it.
5. Click **Launch**.

![](images/launch_session_type.webp)

If you selected no folder, **No storage folder is mounted** appears, even if you have auto-mounted folders. Files outside a mounted folder are deleted when the session ends. To add a folder, click **Cancel** and go back to **Data & Storage**. To go on without one, click **Start**.

A notification at the bottom right shows the status of the session until you close it or the session ends. The session is ready when its status is **RUNNING**. To open Jupyter or another app, see [Open an app](session_apps.md#use_session). The buttons in the notification open the app launcher, the terminal and the logs, or terminate the session. To see the notification again, click **Notifications** in the top bar.

![=384px](images/session_notification.webp)

**Start Session** is disabled when the project has no resource group that can run sessions. Ask your administrator to [assign a resource group](admin_resources.md#manage-resource-group) to the project.

A superadmin can start a session for another user by [working as that user](admin_users.md#use-as-this-user).

<a id="session-type"></a>

## Session Type

| Type | Use it to | When it ends |
|---|---|---|
| **Interactive** | Work in the session yourself, for example in Jupyter or a terminal | When you terminate it, or when an [idleness check](session_idle_checks.md#idleness-checks) does |
| **Batch** | Run a command you prepared | As soon as the command ends |

A batch session has three more fields:

- **Startup Command** (required): the command or script to run when the session is ready. Keep a script in a folder that you mount, and enter its path inside the session, for example `python /home/work/my-folder/train.py`.
- **Session Starts**: select **Enable** to set the earliest start time. The session never starts before it, but it can start later if resources are short.
- **Batch Job Timeout Duration**: select **Enable** to set the longest run time. The session is terminated when it runs longer.

After the command has ended, find the session under **Finished** on the **Sessions** page. Its [log](session_page.md#query-compute-session-log) holds the output and the errors. Save result files in a mounted folder.

![](images/session_type_batch.webp)

<a id="session-naming-rule"></a>

**Session Name** is optional. Without one, the session gets a random name. A name has 4 to 64 characters: English letters, digits, hyphens (`-`), underscores (`_`) and periods (`.`). The first and last characters must be an English letter, a digit or an underscore.

<a id="environments-and-resource-allocation"></a>

## Environments

In **Environments / Version**, select the software the session starts with, and its version. Each environment is a container image with its packages already installed.

To use an image that is not in the list, enter its full name in **Image Name (Manual)**. The field is shown only if your administrator allows it.

![=700px](images/launch_session_environments.webp)

<a id="how-to-add-environment-variable-before-creating-a-session"></a>

### Set environment variables

1. Under **Variable**, click **Add environment variables**. A row appears.
2. Enter the name and the value. A name contains only English letters, digits and underscores, and does not start with a digit. The value cannot be empty, and each name can be used once.

Do not put quotation marks around a value: they become part of it.

Variables whose name looks secret, such as `HF_TOKEN` or `DB_PASSWORD`, reach the session like the others, but the launcher does not remember their values. Enter them again when you start a session from **Recent History** or reload the page.

## Resource Allocation

1. In **Resource Group**, select the group of servers that runs the session. The list shows the groups your administrator opened to you.
2. In **Resource Presets**, select a set of resources.
3. To use other amounts, change the fields below the preset. The fields for CPU, memory and accelerators are shown only if your administrator allows custom amounts.

![=700px](images/launch_session_resource.webp)

| Field | How to choose |
|---|---|
| **CPU** | More cores help only if your program uses several of them. |
| **Memory** | With a GPU, allocate at least twice the memory of the GPU. |
| **Shared Memory (SHMEM)** | Part of **Memory** that processes use to exchange data. Leave **Auto** on, or turn it off to set the amount. With 4 GB of memory or more, **Auto** normally gives 1 GB. With less, it gives 64 MB. For training with several processes, 1 GB or more is recommended. |
| **AI Accelerator** | The number of GPUs or NPUs, or a [fraction of a GPU](resource_sharing.md#gpu-virtualization-and-fractional-gpu-allocation). |

Some accelerators have no memory of their own and use the memory of the host. Their memory cannot be set separately.

If you ask for more than what is free now, the session waits as **PENDING** until enough resources are free, and then starts by itself.

### Select an agent

By default the scheduler chooses the agent, the server that runs the session. If your administrator shows **Select Agent**, you can name the agents you prefer. The list shows what is free on each agent.

The scheduler uses the agents you selected if they have enough free resources. If not, the session runs on another agent, or waits if your administrator allows only the selected ones.

### Use several containers

To run one session on several containers, select **Multi Node** or **Single Node** in **Cluster Mode** and set the number of nodes or containers below it. Each container gets the resources you set above. With two or more, accelerators can be set only in whole numbers. [Cluster sessions](cluster_session.md#backendai-cluster-compute-session) explains which mode to choose.

![=652px](images/cluster_mode.webp)

### Limit the number of threads

By default, every process in a session starts as many OpenMP and OpenBLAS threads as the session has CPU cores. If your program starts several processes, the threads compete and the program slows down. In that case:

1. In **High-Performance Computing Optimizations**, turn off **Use automatic OpenMP optimization**.
2. Set **Number of OpenMP threads** and **Number of OpenBLAS threads** to 1 or 2.

![=700px](images/session_hpc_optimization.webp)

<a id="data-and-storage"></a>

## Data & Storage

Only files in a mounted folder survive the session. You can mount the same folder in other sessions.

1. In **Select Folder**, select one or more folders. To make a new one, click **Create a new storage folder** beside the list. The other members of the current project can see it. For a folder of your own, create it in **My Project** on the Data page first.
2. To mount only a part of a folder, select a subfolder in **Path in folder (source)**.
3. To choose where the folder appears in the session, enter a path in **Container path (destination)**:
   - empty: `/home/work/<folder name>`
   - an absolute path, such as `/data`: that path
   - a relative path, such as `data`: `/home/work/data`

![=700px](images/launch_session_data.webp)

Outside `/home/work`, do not use a path in a system folder such as `/home`, `/mnt`, `/opt`, `/tmp` or `/usr`. The field accepts such a path, but when you click **Launch**, an error appears and the session does not start. If two folders have the same container path, the launcher shows an error until you change one of them. Auto-mounted folders count too.

In the list, **Invited** marks a folder that was shared with you and belongs to neither the current project nor **My Project**. To look into a folder you selected, or to upload files to it, click its name. The [folder explorer](vfolder.md#explore-folder) opens.

Folders with an [auto-mount setting](mount_vfolder.md#automount-folder) are mounted without being selected. They are listed under **Automount Folders**.

If a folder can no longer be mounted, for example because its sharing has ended, it is removed from the selection and you are notified.

<a id="network"></a>
<a id="set-preopen-ports"></a>

## Network

To reach a server that you run inside the session, enter its port in **Preopen Ports**. You cannot add a port after the session has started.

- Enter ports from 1024 to 65535, or a range such as `8000:8005`. Press `Enter`, or type a comma or a space, after each one.
- The same port cannot be entered twice, and your administrator sets how many are allowed. Each port in a range counts.
- Do not enter ports 2000, 2001, 2200, 7681 and 7682: the system uses them. The field does not warn you, but **Launch** can fail with an error.

![=700px](images/launch_session_network.webp)

When the session runs, each port is listed in the [app launcher](session_apps.md#use_session). A port opens an error page until your server listens on it. The server must listen on `0.0.0.0`, not only on `127.0.0.1`.

<a id="confirm-and-launch"></a>

## Confirm and Launch

If a card reports an error, click **Edit** on it. **Launch** stays disabled until every error is gone. If it is disabled and no card reports an error, go back through the steps and look for a message under a field.

![=708px](images/launch_session_confirm.webp)

### Launch several sessions at once

1. Click **Launch Multiple Sessions** in the menu next to **Launch**.
2. Set **Number of sessions**, up to 10. Each session gets the resources shown.
3. Click **Start**.

![](images/session_start_multiple_dropdown.webp)

If the total exceeds your remaining session quota or the free resources, a warning appears and some of the sessions can stay pending.

## Recent History

To start a session with the settings of an earlier one:

1. At the top of the launcher, click **Recent History**.
2. Click the name of a session. **Confirm and Launch** opens with its settings. Values of [variables whose name looks secret](#how-to-add-environment-variable-before-creating-a-session) are missing: enter them again. If you had named that session, the new one gets the same name with random characters added. Otherwise it gets a random name.

The list holds your five latest launches. Sessions launched together are one entry. To keep an entry longer, pin it. You can also rename an entry; the name of the next session does not change. The history is saved with your account, so you see it in every browser.

![](images/recent_history_modal.webp)
