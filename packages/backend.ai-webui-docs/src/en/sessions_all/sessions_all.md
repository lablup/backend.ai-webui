---
navTitle: Compute Sessions
---

# Compute Sessions

This document will cover how to query and create container-based compute sessions and utilize various web applications on the 'Sessions' page.

<a id="start-a-new-session"></a>
<a id="create_session"></a>

## Start a new session


After logging in with a user account, click `Sessions` on the left sidebar.
'Sessions' page lets you start new sessions or use and manage existing running sessions.

![](../images/sessions_page.webp)

For how the list is organized and filtered, see
[Session List View](#session-list-view-and-refresh).

Click the `Start Session` button to start a new compute session.

![](../images/launch_session_type.webp)

:::note
If no resource group that can run sessions is assigned to the current project
(SFTP-only resource groups do not count), the start button on the 'Create a Session' card and the `Start Session` button above the session list
are disabled. Hovering over either button shows "Unavailable because no resource
group is assigned to this project." Ask your administrator to assign a resource
group to the project. Administrators can find how to do this in
[Manage resource group](#manage-resource-group).
:::

<a id="session-type"></a>

### Session Type

In the first page, users can select the type of session, 'interactive' or 'batch'.
If needed, setting the name of the session (optional) is also available.


- Session type: Determines the type of the session. There are two different types of session, \"Interactive\" and \"Batch\".
  The following are the primary distinctions between the two types:

  - Interactive compute session

    - The compute session is used in a way that the user interacts with after
      creating a session without specifying a pre-defined execution script or
      command.
    - The session is not terminated automatically unless user explicitly destroys
      the session or session garbage collectors are set by the admin.

  - Batch compute session

    - **Startup Command** (required): Pre-define the script or command that
      will be executed when a compute session is ready.
    - This session will execute the script as soon as the compute session is ready, and then
      automatically terminates the session as soon as the execution finishes.
      It will utilize the server farm's resources efficiently and flexibly if a user can write the execution script in advance or is
      building a pipeline of workloads.
    - **Session Starts**: Check `Enable` to set the start time of a batch-type compute session.
      However, keep in mind that this feature does not guarantee that the session will start at the registered time.
      It may still stay at 'PENDING' due to the lack of resources, etc. Rather, it guarantees that
      the session WILL NOT run until the start time.
    - **Batch Job Timeout Duration**: Check `Enable` to set the timeout duration of a batch-type compute session.
      The session will automatically terminate if the specified time is exceeded.

    ![](../images/session_type_batch.webp)

<a id="session-naming-rule"></a>

- Session name: Users can specify the name of the compute session to be
  created. If set, this name appears in Session Info, so it is
  distinguishable among multiple compute sessions. If not specified, random
  word will be assigned automatically. Session names must be 4 to 64 characters
  long and can contain only alphanumeric characters, hyphens (`-`), underscores
  (`_`), and periods (`.`). The first and last characters must be an
  alphanumeric character or an underscore.

To create a session on behalf of another user, a superadmin uses the
**Use as this user** action on the Users page.

![](../images/admin_user_act_as_menu.webp)

Confirming it opens a new tab that works with the selected user's permissions
and view, so a session you start there belongs to that user, and the audit log
records the work under both accounts. Click **Exit** to return to your own
account.

![](../images/act_as_banner.webp)

<a id="environments-and-resource-allocation"></a>

### Environments & Resource Allocation


Click the `Next` button below, or the `Environments & Resource Allocation` menu on the right
to proceed to the next page. If you want to create a session without any further
settings, press the `Skip to review` button. In this case, settings on the
other pages will all use the default values.

  ![=708px](../images/launch_session_environments_and_resource.webp)

### Environments


For detailed explanations of each item that can be set on the second page, please
refer to the following:

- Environments: Users can select the base environment for compute sessions such as
  TensorFlow, PyTorch, C++, etc. The compute session will automatically included into the base environment library.
  If users choose another environment, the corresponding packages will be installed by default.
- Version: Users can specify the version of the environment.
  There are multiple versions in a single environment. For example, TensorFlow has multiple versions such as 1.15, 2.3, etc.,
- Image Name: Users can specify the name of the image to be used for the
  compute session. This configuration may not be available depending on the environment settings.
- Set Environment Variable: To give more convenient workspace for users, Backend.AI supports environment variable setting
  in session launching. In this feature, users can add any envs such as `PATH` by filling out
  variable name and value in environment configuration dialog.

  ![=700px](../images/launch_session_environments.webp)

### Resource Allocation


- Resource Group: Specifies the resource group in which to create a compute
  session. A resource group is a unit that groups host servers that each user
  can access. Usually, servers in a resource group would have the same type of
  GPU resources. Administrators can classify servers by any criteria, group them
  into one or more resource groups, configure which resource groups a user
  can use. Users can launch a compute session only on servers in resource groups
  allowed by the administrator. If multiple resource groups are allowed, users could select any group they want.
  However, it cannot be changed when system only allows single-setting.
- Resource Presets: These templates have pre-defined resource sets, such as
  CPU, memory, and GPU, to be allocated to a compute session. Administrators can
  define frequently used resource settings in advance. By adjusting the numerical
  input or sliding the slider, users can allocate the desired amount of resources.

  ![=700px](../images/launch_session_resource.webp)

  The meaning of each item is as follows.
  Clicking the `Help (?)` button will also give more information.

  * CPU: The CPU performs basic arithmetic, logic, controlling, and input/output
    (I/O) operations specified by the instructions. In general, more CPUs are beneficial for high-performance computing workloads.
    But, to reflect the advantage of more CPUs, program code must be written to adapt multiple CPUs.
  * Memory: Computer memory is a temporary storage area. It holds the data and
    instructions that the Central Processing Unit (CPU) needs. When using a GPU in
    a machine learning workload, at least twice the memory of the
    GPU to memory need to be allocated. Otherwise, GPU's idle time will increase, resulting
    penalty in a performance.
  * Shared Memory: The amount of shared memory in GB to allocate for the compute
    session. Shared memory will use some part of the memory set in RAM. Therefore,
    it cannot be greater than the amount specified in RAM.
  * AI Accelerator: AI accelerators (GPUs or NPUs) are well-suited for the
    matrix/vector computations involved in machine learning. AI accelerators speed
    up training / inference algorithms by orders of magnitude, reducing running
    times from weeks to days.
  ![=700px](../images/launch_session_resource_2.webp)

:::note
Some AI accelerators use **unified memory** — they do not have their own dedicated
memory and share the host memory pool instead. When you select such an accelerator,
a separate accelerator-memory amount cannot be set; the accelerator automatically
draws from the host memory pool.
:::

:::note
The **Number of sessions** option is no longer set in this form. To launch
multiple sessions with the same configuration, use the start button's
dropdown menu on the **Confirm and Launch** step. See
[Confirm and Launch](#confirm-and-launch) for details.
:::

  * Select Agent: Select the agent to be assigned. By default, the agent is automatically selected
    by the scheduler. The agent selector displays the actual amount of available resources for each agent.
    Currently, this feature is only supported in single-node, single-container environments.
  * Cluster Mode: Choose how a single compute session is laid out across
    agents. **Single Node** places the main node and all worker nodes on one
    agent (a physical node or virtual machine), while **Multi Node** splits one
    main node and one or more worker nodes across several agents. Hover the
    (`?`) icon next to each option for a short description. After choosing a
    mode, set the **Cluster Size** with the slider or number input: in
    Single Node mode the size counts **containers** on one agent, and in
    Multi Node mode it counts **nodes** spread across agents. You can set a size
    larger than the currently available resources allow, but the session may
    stay pending until enough resources free up. A Multi Node
    session with a size of 1 is created as a Single Node session. For more
    information, refer to the
    [Overview of Backend.AI cluster compute session](#backendai-cluster-compute-session).

    ![=652px](../images/cluster_mode.webp)

:::note
The Agent Select feature may not be available depending on the server environment.
:::

- High-Performance Computing Optimizations: Backend.AI provides configuring values
  related to HPC Optimizations.

  Backend.AI provides configuration UI for internal control variable in `nthreads-var`.
  Backend.AI sets this value equal to the number of session's CPU cores by default,
  which has the effect of accelerating typical high-performance computing workloads.
  Nevertheless, for some multi-thread workloads, multiple processes using OpenMP are used at same time,
  resulting in an abnormally large number of threads and significant performance degradation.
  To resolve this issue, turn off **Use automatic OpenMP optimization**, which is on by default,
  and set **Number of OpenMP threads** and **Number of OpenBLAS threads** to 1 or 2.

![=700px](../images/session_hpc_optimization.webp)

<a id="data-and-storage"></a>

### Data & Storage


Click the `Next` button below, or the `Data & Storage` menu on the right to proceed to the next page.

When a compute session is destroyed, data deletion is set to default.
However, data stored in the mounted folders will survive.
Data in those folders can also be reused by mounting it when creating another compute session.

![=700px](../images/launch_session_data.webp)

Users can specify the storage folders to mount in the compute session with the
folder selector.

The folder list shows the project that owns each folder. An **Invited** label
marks a folder shared from a project other than the current project and your
personal project. If you have no access to that project, `-` appears instead
of its name.

![=700px](../images/launch_session_folder_selector.webp)

Each selected folder is listed as a row with two path fields:

- **Path in folder (source)**: The subfolder inside the storage folder to mount.
   Click the field to browse the folder and pick a directory; leave it empty to
   mount the folder root.
- **Container path (destination)**: The path inside the container where the folder
   is mounted. Leave it empty to mount the folder on `/home/work/<folder name>`,
   enter an absolute path to mount it on that path, or enter a relative path to
   mount it under `/home/work/`. A path that overlaps another mounted folder or an
   auto-mounted folder is reported as an error, and the session cannot be launched
   until the overlap is resolved.

Click the remove (`X`) button at the end of a row to drop that folder from the
mount list. Folder explorer can be used by clicking folder name. For further
information, please refer [Explore Folder](#explore-folder) section.

![](../images/folder_explorer.webp)

Folders with an [auto-mount setting](#automount-folder) are listed as
`Automount Folders` below the rows. They do not need to be selected.

:::note
If a folder in the selection can no longer be mounted, for example when its
sharing has been revoked, it is removed from the selection and a notification
is shown.
:::

<a id="network"></a>

### Network

Click the `Next` button below, or the `Network` menu on the right to proceed to the next page.
On this page, Network configuration can be done such as Preopen Ports.

- Set Preopen Ports: Provides an interface for users to set preopen ports in a
  compute session. Refer to the [How to add preopen ports before session creation](#set-preopen-ports) for further information.


![=700px](../images/launch_session_network.webp)

<a id="confirm-and-launch"></a>

### Confirm and Launch


If you are done with the network setting, click the `Next` button below, or
`Confirm and Launch` button on the right to proceed to the last page.

On the last page, users could view information of session(s) to create,
such as environment itself, allocated resources, mount information,
environment variables set on the previous pages, preopen ports, etc.,
Review the settings, then click the `Launch` button to launch the session.
Click the `Edit` button located at the top right of each card to redirect to relevant page.

![=708px](../images/launch_session_confirm.webp)

To launch more than one session at once with the same configuration, click the
more (`...`) icon next to the `Launch` button to open its dropdown menu and
select **Launch Multiple Sessions**. A dialog appears where you can set the
**Number of sessions** to create; each session is created independently with
the resources shown on the form. The single-click `Launch` action still starts
one session by default.

![](../images/session_start_multiple_dropdown.webp)

![=750px](../images/session_start_dropdown.webp)

:::note
You can launch up to 10 sessions at once. If the requested total
exceeds your remaining session quota, a warning is shown and some sessions may
be queued until resources become available.
:::

If there is an issue with the settings, an error message will be displayed as follows.
Users can edit their settings when this happens.

![=700px](../images/launch_session_error_card.webp)

If you click the `Launch` button without mounting any folder, a warning dialog appears stating that there are no mounted folders.
If folder mounting is not required, you can ignore the warning and click the `Start` button in the dialog to proceed.

![=400px](../images/no_folder_notification_dialog.webp)

When a new compute session is added in the **Running** tab, a notification appears at the bottom-right corner of the screen.
The bottom-left area of the notification displays the session status, while the bottom-right area includes buttons for opening the app dialog,
launching the terminal, viewing container logs, and terminating the session.
You can also view this session creation notification by clicking **Notifications** in the header.

![](../images/session_created.webp)


![=384px](../images/session_notification.webp)

By clicking the app dialog button on the far left, you can view the available app services.

![=450px](../images/app_dialog.webp)

### Recent History


'Session Launcher' page provides a set of options for creating sessions. The
`Recent History` feature remembers information about previously created sessions.

![](../images/recent_history.webp)

![](../images/recent_history_modal.webp)

The `Recent History` modal stores information about the five most recently created sessions.
Clicking a session name takes you to the 'Confirm and Launch' page, which is the final step of session creation.
Each item can be renamed or pinned for easier access.


:::note
The session list on the 'Sessions' page always shows only the sessions you
have created, regardless of your role. Project admins can view the sessions of
other users in the project on the **Sessions** page under **Project Settings**.
Administrators can view the sessions of other users on the **Sessions** page of
the admin console (**Switch to Admin Console** in the user menu).
:::

:::note
Compute session list may not be displayed normally due to intermittent
network connection problems, and etc. This can be solved by refreshing the
browser.
:::

<a id="how-to-add-environment-variable-before-creating-a-session"></a>

## How to add environment variable before creating a session

To give more convenient workspace for users, Backend.AI supports environment variable setting
in session launching. In this feature, users can add any envs such as `PATH` by filling out
variable name and value in environment configuration dialog.

To add environment variable, simply click `+ Add environment variables` button of the Variable.
Also, you can remove the variable by clicking `-` button of the row that you want to get rid of.

![=700px](../images/launch_session_env.webp)

You can write down variable name and value in the same line of the input fields.

<a id="set-preopen-ports"></a>

## How to add preopen ports before creating a session

Backend.AI supports preopen ports setting at container startup. When using this feature, there is no need to build
separate images when you want to expose the serving port.

To add preopen ports, simply enter multiple values separated by either a comma (,) or a space.
You can also enter a port range in the form `start:end`, such as `8000:8010`.

![=700px](../images/preopen-ports-config.webp)

On the fourth page of the session creation page, users can add, update and delete written preopen ports. To see more detailed
information, please click the `Help (?)` button.

Users can put port numbers in between 1024 ~ 65535, to the input fields. Then, press `Enter`. Users can specify multiple ports, separated by commas (,) or spaces.
The number of ports you can add is limited by the system configuration, and the same port cannot be added twice.
Users can check the configured preopen ports in the session app launcher.

![](../images/session_app_launcher.webp)


:::note
The preopen ports are **the internal ports within the container**. Therefore, unlike other apps, when users click the
preopen ports in the session app launcher, a blank page will appear. Please bind a server to the respective port
before use.
:::
