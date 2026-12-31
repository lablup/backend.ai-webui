---
navTitle: Apps in a Session
---

# Apps in a Session

<a id="use_session"></a>

## Use Jupyter Notebook

Let's look at how to use and manage an already running compute session.
Click the first icon in the upper-right corner of the session detail panel to open the app launcher, which shows
the app services available for that session.

![=450px](../images/app_dialog.webp)


:::note
There are two check options under the app icons. Opening the app with each item checked
applies the following features, respectively:

<a id="open-app-to-public"></a>

* Open app to public: Open the app to the public. Basically, web services
  such as Terminal and Jupyter Notebook services are not accessible by
  other users, even if the user knows the service URL, since they are
  considered unauthenticated. However, checking this option makes it possible
  for anyone who knows the service URL (and port number) to access and use it. Of
  course, the user must have a network path to access the service. To limit who
  can connect, enter the allowed client IP addresses or CIDR ranges, separated
  by commas or spaces, in the field below the option.
* Try preferred port: Without this option checked, a port number for the web service is randomly
  assigned from the port pool prepared in advance by Backend.AI.
  If you check this item and enter a specific port number, the entered
  port number will be tried first. However, there is no guarantee that the desired
  port will always be assigned because the port may not exist at all in the port
  pool or another service may already be using the port. In this case, the
  port number is randomly assigned. The port number must be between 1025 and 65534.

Depending on the system configuration, these options may not be shown.
:::

Let's click on Jupyter Notebook.

![](../images/jupyter_app.webp)

Pop up windows will show that Jupyter Notebook is running. This
notebook was created inside a running compute session and can be used easily
with the click of a button. Also, there is no need for a separate package installation process because the language environment and
library provided by the computation session can be used as it is. For detailed
instructions on how to use Jupyter Notebook, please refer to the official Jupyter Notebook
documentation.

Click the `NEW` button at the top right and select the Notebook for Backend.AI,
then the ipynb window appears where users can enter their own code.

![=404px](../images/backendai_notebook_menu.webp)

In this window, users can enter and execute any code that they want by using the
environment that session provides. The code is executed on one of the
Backend.AI nodes where the compute session is actually created and there is no
need to configure a separate environment on the local machine.

![](../images/notebook_code_execution.webp)

When window is closed, `Untitled.ipynb` file can be founded in the notebook file explorer.
Note that the files created here are deleted when session is terminated. The way to preserve those files even
after the session is terminated is described in the Data & Storage Folders section.

![](../images/untitled_ipynb_created.webp)

## Use web terminal

This section will explain how to use the web terminal. Click the
terminal icon(second button) to use the container's ttyd app. A terminal will appear in a new window
and users can run shell commands to access the computational session as shown in the following figure.
If familiar with the commands, users can easily run various Linux commands. `Untitled.ipynb` file
can be found in Jupyter Notebook, which is listed with the `ls` command. This shows that both apps
are running in the same container environment.

![](../images/session_terminal.webp)

Files created here can also be immediately seen in the Jupyter Notebook as well. Conversely, changes made to files in Jupyter
Notebook can also be checked right from the terminal. This is because they are using the same files in the same compute session.

In addition to this, users can use web-based services such as TensorBoard, Jupyter
Lab, etc., depending on the type of environments provided by the compute session.

## Advanced web terminal usage

The web-based terminal internally embeds a utility called
[tmux](https://github.com/tmux/tmux/wiki). tmux is a terminal multiplexer that
supports to open multiple shell windows within a single shell, so as to allow
multiple programs to run in foreground simultaneously. If users want to take
advantage of more powerful tmux features, they can refer to the official tmux
documentation and other usage examples on the Internet.

Here we are introducing some simple but useful features.

### Copy terminal contents

tmux offers a number of useful features, but it's a bit confusing for first-time
users. In particular, tmux has its own clipboard buffer, so when copying the
contents of the terminal, users can suffer from the fact that it can be pasted
only within tmux by default. Furthermore, it is difficult to expose user
system's clipboard to tmux inside web browser, so the terminal
contents cannot be copied and pasted to other programs of user's computer. The
so-called `Ctrl-C` / `Ctrl-V` is not working with tmux.

If copy and paste of terminal contents is needed to system's clipboard,
users can temporarily turn off tmux's mouse support. First, press `Ctrl-B` key
to enter tmux control mode. Then type `:set -g mouse off` and press `Enter`
(note to type the first colon as well). Users can check what they are
typing in the status bar at the bottom of the screen. Then drag the desired text
from the terminal with the mouse and press the `Ctrl-C` or `Cmd-C` (in Mac)
to copy them to the clipboard of the user's computer.

With mouse support turned off, scrolling through the mouse wheel is not supprted, to see
the contents of the previous page from the terminal. In this case, users can turn
on mouse support. Press `Ctrl-B`, and this time, type `:set -g mouse
on`. Now scrolling through mouse wheelis available to see the contents of the previous page.

If you remember `:set -g mouse off` or `:set -g mouse on` after `Ctrl-B`,
you can use the web terminal more conveniently.


:::note
`Ctrl-B` is tmux's default control mode key. If users set another control key
by modifying `.tmux.conf` in user home directory, they should press the set
key combination instead of `Ctrl-B`.
:::

:::note
In the Windows environment, refer to the following shortcuts.

* Copy: Hold down `Shift`, right-click and drag
* Paste: Press `Ctrl-Shift-V`
:::

### Check the terminal history using keyboard

There is also a way to copy the terminal contents and check the previous
contents of the terminal simultaneously. It is to check the previous contents
using the keyboard. Again, click `Ctrl-B` first, and then press the `Page
Up` and/or `Page Down` keys. To exit search mode, just press the `q`
key. With this method, users can check the contents of the terminal history even
when the mouse support is turned off.

<a id="tmux_guide"></a>

### Spawn multiple shells

The main advantage of tmux is to launch and use multiple shells in one
terminal window. Pressing `Ctrl-B` key and `c`. will show the new shell environment.
Previous window is not visible at this point, but is not terminated.
Press `Ctrl-B` and `w`. List of shells currently open on tmux is shown.
Shell starting with `0:` is the initial shell environment, and the shell
starting with `1:` is the one just created. Users can move between shells
using the up/down keys. Place the cursor on the shell `0:` and press the Enter
key to select it.

![](../images/tmux_multi_session_pane.webp)

In this way, users can use multiple shell environments within a web terminal. To exit or terminate the
current shell, just enter `exit` command or press `Ctrl-B x` key and then
type `y`.

In summary:

- `Ctrl-B c`: create a new tmux shell
- `Ctrl-B w`: query current tmux shells and move around among them
- `exit` or `Ctrl-B x`: terminate the current shell

Combining the above commands allows users to perform various tasks simultaneously
on multiple shells.

<a id="integration-examples"></a>

## Integration examples

In this section, we would like to introduce several common examples of applications,
toolkits, and machine learning tools that can be utilized on the Backend.AI platform.
Here, we will provide explanations of the basic usage of each tool and how to set them
up in the Backend.AI environment, along with simple examples. We hope this will help
you choose and utilize the tools you need for your projects.

Please note that the content covered in this guide is based on specific versions
of the programs, so the usage may vary in future updates. Therefore, please use this
document for reference and also check the latest official documentation for any changes.
Now, let's take a look at the powerful tools available for use on Backend.AI one by one.
We hope this section will serve as a useful guide for your research and development.

### Using MLFlow

There are many executable images in Backend.AI supports MLFlow and MLFlow UI as built-in app.
But in order to execute it, you may need extra procedures. By following instructions below,
you will be able to track parameters and result at Backend.AI as if you are using it on your
local environment.


:::note
In this section, we will regard you already created session and about to execute an app in the session.
If you don't have any experience in creating session and executing app inside, please have a
look through [How to create a session](#start-a-new-session) section.
:::

First, launch the terminal app `Console` and execute the command below. It will start the MLflow Tracking UI server.

```bash
mlflow ui --host 0.0.0.0
```

Then, Click "MLFlow UI" app in app launcher dialog.

![=450px](../images/app_dialog.webp)

After few moment, you will see a new page for MLFlow UI.

![](../images/mlflow_UI.webp)

By using MLFlow, you can track experiments, such as metrics and parameters every time you run.
Let's start tracking experiments from simple example.

```bash
wget https://raw.githubusercontent.com/mlflow/mlflow/master/examples/sklearn_elasticnet_diabetes/linux/train_diabetes.py
python train_diabetes.py
```

After executing python code, you may see the experiments result in MLFlow.

![](../images/mlflow_first_execution.webp)

You can also set hyperparameter by giving arguments with code execution.

```bash
python train_diabetes.py 0.2 0.05
```

After a few training, you can compare trained models with results.

![](../images/mlflow_multiple_execution.webp)
