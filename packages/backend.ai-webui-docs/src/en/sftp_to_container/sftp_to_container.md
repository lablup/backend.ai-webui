---
navTitle: SFTP to Container
---

<a id="ssh-sftp-container"></a>

# SSH/SFTP Connection to a Compute Session

Backend.AI supports SSH/SFTP connection to the created compute sessions
(containers). In this section, we will learn how to do it.

<a id="for-linux-mac"></a>

## For Linux / Mac

First, create a compute session. Click the session name to open the session
details, click the **See App Dialog** button, and then click the SSH / SFTP icon.
Then, a daemon that allows SSH/SFTP access
from inside the container will be initiated, and the WebUI app interacts with
the daemon through a local proxy service.

:::note
You cannot establish a SSH/SFTP connection to the session until you click
the SSH/SFTP icon. When you close the WebUI app and launch it again, the
connection between the local proxy and the WebUI app is initialized, so the
SSH/SFTP icon must be clicked again.
:::

Next, a dialog containing SSH/SFTP connection information pops up. The
dialog shows the **User**, **Host**, and **Port** to connect to, ready-made
`sftp`, `scp`, and `rsync` example commands. To connect, use your own SSH
keypair: register its public key in
[SSH Keypair Management](#user-ssh-keypair-management) of the User Settings
page before creating the session, and keep the matching private key on your
local machine.

![=800px](../images/SSH_SFTP_connection.webp)
<!-- TODO: Recapture the dialog without the Download SSH Key button -->

![](../images/sftp_app.webp)

Always take the connection address from the **Host** and **Port** fields of this
dialog. The values depend on how you use Backend.AI. If the connection information cannot be
resolved, the dialog does not open at all and an error notification explains the
reason — see [Connection Errors](#connection-errors).

To SSH connect to the compute session with your SSH private key, you
run the following command in the shell environment. You should write the
path to your private key file after `-i` option, the port number
from the dialog after `-p` option, and the host from the dialog as the
connection address. The user inside the compute session is
usually set to `work`, but if your session uses other account, the `work`
part in `work@<host>` should be changed to the actual session account. If
you run the command correctly, you can see that SSH connection is made to the
compute session and you are welcomed by the container's shell environment. Replace the
host and port in the transcript below with the values shown in your own dialog.

```shellsession
$ ssh \
    -i ~/.ssh/id_ed25519 -p 30722 \
    -o StrictHostKeyChecking=no \
    -o UserKnownHostsFile=/dev/null \
    work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:30722' (RSA) to the list of known hosts.
f310e8dbce83:~$
```

Connecting by SFTP would almost be the same. After running the SFTP client and
setting public key-based connection method, simply specify your private key
file as the SSH private key. Each FTP client may adopt different way, so refer to
each FTP client manual for details.

:::note
The SSH/SFTP connection port number is randomly assigned each time when a session
is created. If you want to use a specific SSH/SFTP port number, check
**Try preferred port** in the app dialog and enter a port number between 1025
and 65534 before you click the SSH / SFTP icon. If the option is not shown, ask
your administrator to enable it. However, if
SSH/SFTP connections are made by two or more compute sessions at the same
time, the second SSH/SFTP connection cannot use the designated port (since
the first SSH/SFTP connection has already taken it), so a random port number
will be assigned.
:::

:::note
You can also authorize additional public keys by creating a user-type folder
named `.ssh` and appending them to an `authorized_keys` file in that folder.
:::

:::note
If you receive the following warning message, try again after changing the
permission of your private key file to 600. (`chmod 600 "<private key path>"`)

![](../images/bad_permissions.webp)
:::

<a id="connection-errors"></a>

### Connection Errors

To open an SSH/SFTP connection, the WebUI starts the SSH/SFTP service in the
session and gets the connection information through the App Proxy of the
session's resource group. If either step fails, no connection dialog opens and a
notification reports the reason instead. The main messages are:

- **Could not connect to the app. Check your network connection.**: Your browser
  could not reach the App Proxy, or could not read its response. The App Proxy
  may be down, blocked by a firewall, or served over HTTP while the WebUI uses
  HTTPS. Check your network connection and try again. If the message keeps
  appearing, ask your administrator to check that the App Proxy is running and
  that the **App Proxy Server Address** of the resource group is correct.
- **The server did not respond (HTTP 504).**: A server on the connection path,
  such as a gateway, returned an error page instead of a normal response. The
  number is the HTTP status code and can differ. Wait a moment and click the
  SSH/SFTP icon again. If the message keeps appearing, report it to your
  administrator together with the number.
- **The server did not respond in time.**: No response arrived within the time
  limit. The server may be busy, or a firewall may be silently dropping the
  connection. Wait a moment and click the SSH/SFTP icon again. If the message
  keeps appearing, ask your administrator to check the Backend.AI server, the
  App Proxy, and the firewall.
- **Proxy is not ready yet. Check proxy settings for detail.**: The App Proxy
  responded, but did not return usable connection information. Click the SSH/SFTP
  icon again. If the message keeps appearing, ask your administrator to check the
  App Proxy of the resource group. In the WebUI desktop app, this message also
  appears when the local proxy built into the app has not started yet. In that
  case, wait a few seconds and click the icon again, or restart the app.
- **Proxy direct TCP connection is not supported yet**: The App Proxy answered,
  but it does not offer the direct TCP connection that SSH/SFTP requires.
  Web-based apps such as Jupyter Notebook and Terminal still work on the same
  session. Ask your administrator to enable a TCP-capable App Proxy for the
  resource group.
- **The app cannot be launched due to an invalid URL.**: The App Proxy returned
  an address that the WebUI cannot interpret. Click the SSH/SFTP icon again, and
  if the message persists, report it to your administrator together with the
  name of the session's resource group.

<a id="for-windows-filezilla"></a>

## For Windows / FileZilla

Backend.AI WebUI app supports OpenSSH-based public key connection (RSA2048).
To access with a client such as PuTTY on Windows, a private key must be
converted into a `ppk` file through a program such as PuTTYgen. You can refer
to the following link for the conversion method:
https://wiki.filezilla-project.org/Howto. For easier explanation, this section
will describe how to connect to SFTP through FileZilla client on Windows.

Refer to the connection method on Linux/Mac, create a compute session, check the
connection port, and prepare the private key of the keypair you registered in
User Settings. If your private key is an OpenSSH-based key and you use a client
that supports only Windows or ppk type keys, you must convert it. Here, we will
convert through the PuTTYgen program installed with PuTTY. After running the
PuTTYgen, click on the import key in the Conversions menu. Select your private
key file from the file open dialog. Click the Save private key button of
PuTTYGen and save the file as a `.ppk` file (for example, `my_key.ppk`).

![](../images/puttygen_conversion.webp)

After launching the FileZilla client, go to the Settings-Connection-SFTP
and register the converted `.ppk` key file (the original private key file for
clients supporting OpenSSH).

![=628px](../images/filezilla_setting.webp)

Open Site Manager, create a new site, and enter the connection information as
follows.

![=798px](../images/filezilla_site_setting.webp)

When connecting to a container for the first time, the following confirmation
popup may appear. Click the OK button to save the host key.

![=501px](../images/unknown_host_key.webp)

After a while, you can see that the connection is established as follows. You
can now transfer large files to `/home/work/` or other mounted storage folder
with this SFTP connection.

![](../images/filezilla_connection_established.webp)

<a id="for-visual-studio-code"></a>

## For Visual Studio Code

Backend.AI supports to develop with the local Visual Studio Code through SSH/SFTP
connection to a compute session. Once connected, you can interact with files and
folders anywhere on the compute session. In this section, we will learn how to
do it.

First, you should install Visual Studio Code and the Remote Development
extension pack.

Link: https://aka.ms/vscode-remote/download/extension

![](../images/vscode_install_remote_ssh.webp)

After installing the extension, you should configure the SSH connection for the
compute session. In the VSCode Remote Connection dialog, click the copy icon button
to copy the Visual Studio Code remote SSH password. Also, remember the host and
the port number shown in the dialog.

![=418px](../images/download_ssh_key.webp)

Then, set the SSH config file. Edit the `~/.ssh/config` file (for Linux/Mac)
or `C:\Users\[user name]\.ssh\config` (for Windows) and add the following block.
Enter the host and the port number from the dialog in the `Hostname` and `Port`
lines.
For convenience, we set the hostname to `bai-vscode`. It can be changed to any alias.

```
Host bai-vscode
User work
# write down the host and the port number that you remembered
Hostname 127.0.0.1
Port 49335
StrictHostKeyChecking no
UserKnownHostsFile /dev/null
```

Now in the Visual Studio Code, select the `Command Palette...` from `View` menu.

![](../images/vscode_view_commandpalett.webp)

Visual Studio Code can automatically detect the type of host you are connecting
to. Let's choose `Remote-SSH: Connect to Host...`.

![](../images/vscode_remote_ssh_connect.webp)

You will see the list of hosts in `.ssh/config`. Please select the host to
connect, in this case, `bai-vscode`.

![](../images/vscode_remote_ssh_select_host.webp)

Selecting the host name will lead you to access the remote compute session.
After you are connected, you will see an empty window. You can always refer to
the Status bar to see which host you are connected to.

![=333px](../images/vscode_connect_finish.webp)

You can then open any folder or workspace on the remote host by accessing `File >
Open...` or `File > Open Workspace...` menu just as you usually would do!

![=614px](../images/vscode_connected_host_file_open.webp)
