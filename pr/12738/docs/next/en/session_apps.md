---
navTitle: Apps in a Session
---

# Apps in a session

You can open Jupyter, a terminal and other apps of a running session in your browser. They need no setup on your computer: the code runs in the session, with the packages and resources of the session.

<a id="use_session"></a>

## Open an app

You can open apps only in your own sessions and only while they run. Upload sessions have no app button.

1. On the **Sessions** page, click the session name.
2. Click **See App Dialog**, the first icon at the top right of the panel. The app launcher opens.
3. Click an app. It opens in a new tab.

![=450px](images/app_dialog.webp)

Which apps you see depends on the environment of the session. The ports you added as [preopen ports](sessions_all.md#set-preopen-ports) are listed below the apps.

Some apps need one more step:

- **TensorBoard** asks for the folder with your logs and suggests `/home/work/logs`. The folder must already exist. A TensorBoard that is already running in the session is restarted.
- **MLFlow UI** and **NNI Board** work only after you started them in the terminal. See [Track experiments with MLFlow](#using-mlflow).
- **SSH / SFTP**, **Visual Studio Code (Desktop)**, VNC and RDP connect a program on your own computer. See [SSH / SFTP connection](sftp_to_container.md#ssh-sftp-container).

In a browser, **SSH / SFTP** and **Visual Studio Code (Desktop)** appear only if your administrator turned on **Show TCP apps**. The desktop app always shows them.

<a id="open-app-to-public"></a>

### Let other people open the app

Normally only you can open the apps of your session. Your administrator decides whether **Open app to public** is shown. The desktop app never shows it.

:::warning
Anyone on the network who knows the address of a public app can use it, and with it the files and the terminal of your session. If you leave the address field empty, every IP address is allowed. You can close a public app only by terminating the session, so share apps from a session you can end. The server may also close a web app that nobody has used for a while.
:::

1. In the app launcher, select **Open app to public**.
2. Enter the client IP addresses or ranges you want to allow, separated by commas, for example `10.0.0.0/24`.
3. Click the app and give its address to the others. If the app was already open, it now gets a new address; only this one is public.

To stop sharing, terminate the session. Opening the app again without the option does not close the public address.

### Use a port of your choice

An app normally gets a random port. Your administrator decides whether **Try preferred port** is shown. To ask for a certain port, select **Try preferred port** and enter a number from 1025 to 65534 before you click the app. If that port is taken or not allowed, the app does not open. Try another port, or clear **Try preferred port** to get a random one.

The port counts only when the app is opened for the first time. An app that is already open keeps its port.

<a id="use-jupyter-notebook"></a>

## Write code in Jupyter Notebook

:::warning
A new notebook is saved in the folder you opened in Jupyter. If that is not a [mounted folder](sessions_all.md#data-and-storage), the notebook is deleted when the session ends.
:::

1. In the app launcher, click **Jupyter Notebook**.
2. In the file list of Jupyter, open a mounted folder. It has the name of the folder you selected when you started the session.
3. Open the **New** menu and select the environment of your session. An empty notebook opens.
4. Enter your code and run it.

<a id="use-web-terminal"></a>

## Use the web terminal

Click **Execute Terminal App** at the top right of the session panel, or **Console** in the app launcher. The terminal and Jupyter work on the same files. To share the terminal or to choose its port, use **Console**.

The terminal runs [tmux](https://github.com/tmux/tmux/wiki), which changes how you copy and scroll.

<a id="advanced-web-terminal-usage"></a>
<a id="copy-terminal-contents"></a>

### Copy text from the terminal

tmux keeps copied text to itself. To copy to the clipboard of your computer, turn off the mouse support of tmux first:

1. Press `Ctrl+B`, type `:set -g mouse off` and press `Enter`. The text you type appears at the bottom of the screen.
2. Select the text with the mouse and press `Ctrl+C`, or `Cmd+C` on a Mac.
3. To scroll with the mouse wheel again, press `Ctrl+B`, type `:set -g mouse on` and press `Enter`.

On Windows there is a shorter way. To copy, hold down `Shift` and drag with the right mouse button. To paste, press `Ctrl+Shift+V`.

<a id="check-the-terminal-history-using-keyboard"></a>

### Scroll with the keyboard

Press `Ctrl+B`, then `Page Up` or `Page Down`. This also works while mouse support is off. Press `q` to go back to the prompt.

<a id="tmux_guide"></a>

### Work in several shells

One terminal can hold several shells. A shell you do not see keeps running.

| Keys | What they do |
|---|---|
| `Ctrl+B`, then `c` | Open a new shell |
| `Ctrl+B`, then `w` | List the shells. Choose one with the arrow keys and press `Enter`. |
| `Ctrl+B`, then `x`, then `y` | Close the shell. Typing `exit` does the same. |

![](images/tmux_multi_session_pane.webp)

If you set another prefix key in `.tmux.conf`, press that key instead of `Ctrl+B`.

<a id="integration-examples"></a>
<a id="using-mlflow"></a>

## Track experiments with MLFlow

If the app launcher of your session lists **MLFlow UI**, you can compare the parameters and results of your training runs in it. If not, start a session with another environment.

1. Open the terminal and start the MLFlow server in a mounted folder, so that the records are kept when the session ends:

   ```bash
   cd "/home/work/<folder name>"
   mlflow ui --host 0.0.0.0
   ```

2. In the app launcher, click **MLFlow UI**, then **I checked and I'll start**. The page of MLFlow opens in a new tab. If you see an error page, the MLFlow server is not running.
3. Open a second shell with `Ctrl+B`, then `c`, and run the training example of MLFlow in the same folder:

   ```bash
   cd "/home/work/<folder name>"
   wget https://raw.githubusercontent.com/mlflow/mlflow/master/examples/sklearn_elasticnet_diabetes/linux/train_diabetes.py
   python train_diabetes.py
   ```

4. Run it again with other parameters:

   ```bash
   python train_diabetes.py 0.2 0.05
   ```

Each run is a new row in **MLFlow UI**. Select several rows to compare them.

![](images/mlflow_multiple_execution.webp)
