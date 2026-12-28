---
navTitle: Mount Storage Folders
---

<a id="mounting-folders-to-a-compute-session"></a>

# Mount storage folders in a session

Mount a storage folder when you start a session to read and write its files there. Files in a mounted folder stay when the session is terminated. All other files, including those directly under `/home/work/`, are lost.

You cannot add a folder to a running session. Start a new one.

<a id="session-mounts"></a>

## Mount a folder

1. On the **Sessions** page, click **Start Session**.
2. Go to the **Data & Storage** step.
3. Open **Select Folder** and select one or more folders. To make a new one, click **Create a new storage folder** (`+`).
4. Finish the other steps and start the session.

![](images/create_session_with_folders.webp)

The folder is mounted under its own name: a folder named `test` is at `/home/work/test`. To check, open a terminal in the session and run `ls`.

<a id="change-what-is-mounted-and-where"></a>

### Choose the path

Each selected folder has two optional fields:

- **Path in folder (source)**: mounts a directory inside the folder instead of the whole folder. Click the field to browse the folder. The path cannot contain `..`.
- **Container path (destination)**: mounts the folder somewhere else. `/workspace` mounts it at `/workspace`, and `data` mounts it at `/home/work/data`. To check, run `ls` with this path.

Two folders cannot use the same container path. The paths of auto-mounted folders count too.

<a id="automount-folder"></a>

## Auto-mounted folders

An auto-mounted folder is mounted in new sessions without being selected. Which sessions depends on the project of the folder:

- A folder in **My Project**, your personal project, is mounted in every session you create, in any project.
- A folder in any other project is mounted in every session created in that project. You need permission to set auto-mounts there; ask your administrator for it.

To auto-mount an existing folder:

1. On the **Data** page, click the folder's name.
2. In the **Metadata** tab, find **Auto-mount** and click **Add auto-mount**.
3. Enter the **Mount path** in the session, for example `/home/work/datasets`.
4. To mount only a part of the folder, enter it in **Subpath**. A dot (`.`) mounts the whole folder.
5. Select the **Mount permission** and click **Add**.

![=697px](images/vfolder_automount_metadata_section.webp)

To change or stop it, click **Edit auto-mount** or **Remove auto-mount** in the same place. For a new folder, turn on **Auto-mount settings** when you [create it](vfolder.md#create-storage-folder).

The **Auto-mount** column on the **Data** page shows which folders are auto-mounted. When you start a session, these folders are listed under **Automount Folders** and cannot be selected again.

<a id="using-automount-folder"></a>

## Keep installed packages between sessions

Packages you install in a session are lost with it. To have them in later sessions, install them in a folder that is auto-mounted at the path given below.

<a id="using-pip-with-automountfolder"></a>

### Install Python packages with pip

`pip` installs your own packages in `/home/work/.local`.

1. [Create a storage folder](vfolder.md#create-storage-folder). Under **Target Project**, select **My Project**, your personal project, so that it is mounted only in your own sessions.
2. In the same dialog, turn on **Auto-mount settings** and set **Mount path** to `/home/work/.local`. Leave **Mount permission** at **Read & Write**.
3. Start a new session and open a terminal.
4. Install the package:

   ```bash
   pip install tqdm
   ```

New sessions can use `tqdm` without installing it again. Packages are kept apart for each Python version, so install them again when you use a session with another version.

<a id="using-linuxbrew-with-automountfolder"></a>

### Install packages with Homebrew

`apt` and `yum` need `sudo`, which you cannot use in a session unless your administrator allows it. [Homebrew on Linux](https://docs.brew.sh/Homebrew-on-Linux) works without it.

1. [Create a storage folder](vfolder.md#create-storage-folder). Under **Target Project**, select **My Project**, your personal project, so that it is mounted only in your own sessions.
2. In the same dialog, turn on **Auto-mount settings** and set **Mount path** to `/home/linuxbrew/.linuxbrew`. Leave **Mount permission** at **Read & Write**.
3. Start a new session and open a terminal.
4. Install Homebrew:

   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

5. Make the `brew` command available in this terminal:

   ```bash
   eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"
   ```

6. Install a package:

   ```bash
   brew install hello
   ```

New sessions can use Homebrew and the packages you installed with it. If a new session does not find `brew`, run the command of step 5 again. To run it in every session, add it to `.bashrc` in the [user settings](user_settings.md#general-tab).
