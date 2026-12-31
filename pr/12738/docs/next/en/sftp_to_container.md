---
navTitle: SSH / SFTP Connection
---

<a id="ssh-sftp-container"></a>

# SSH / SFTP connection

You can connect to a running session over SSH to work in it from your own terminal or Visual Studio Code, or to copy files with an SFTP client. Only files in a [mounted folder](sessions_all.md#data-and-storage), `/home/work/<folder name>`, are kept when the session ends.

Before you start the session, register the public key of an SSH keypair in the [user settings](my_account.md#user-ssh-keypair-management). The private key stays on your computer. A session that is already running does not get a key you register now, so start a new one. [Visual Studio Code](#for-visual-studio-code) connects with a password and needs no key.

<a id="open-ssh-connection"></a>

## Open the connection

In a browser, **SSH / SFTP** and **Visual Studio Code (Desktop)** appear only if your administrator turned on **Show TCP apps**. The desktop app always shows them.

1. On the **Sessions** page, click the session name, then click **See App Dialog**. In an upload session, click **Run SFTP server** instead and skip the next step.
2. Click **SSH / SFTP**. A dialog shows the **User**, **Host** and **Port** of the connection, and `sftp`, `scp` and `rsync` commands. Replace the paths of the private key and of the files before you run them.

The connection exists only after you click **SSH / SFTP**. Always take the host and port from the dialog: they can change when you open the connection again. If your administrator allows it, use [**Try preferred port**](session_apps.md#use_session) to ask for the same port each time. The connection fails if that port is taken.

If no dialog opens, see [Connection errors](#connection-errors).

<a id="for-linux-mac"></a>

## Connect from a terminal

Enter the host and port from the dialog and the path of your private key:

```bash
export SESSION_HOST="<host in the dialog>"
export SESSION_PORT="<port in the dialog>"
ssh -i ~/.ssh/id_ed25519 -p "$SESSION_PORT" \
  -o StrictHostKeyChecking=no \
  -o UserKnownHostsFile=/dev/null \
  "work@$SESSION_HOST"
```

`work` is the usual account in a session, and the dialog always shows it. If the image of your session uses another account, change it.

If SSH warns that the permissions of the key file are too open, run `chmod 600 ~/.ssh/id_ed25519` and connect again. If it says `Permission denied (publickey)`, check that the private key belongs to the public key you registered, and that you registered it before the session started.

To log in with further keys, add their public keys to the file `/home/work/.ssh/authorized_keys` in the terminal of the session. The file is gone when the session ends.

<a id="for-windows-filezilla"></a>

## Copy files with FileZilla

These steps are for Windows. If your client accepts only `.ppk` keys, convert your private key first with PuTTYgen, which is installed with PuTTY:

1. In PuTTYgen, click **Conversions**, then **Import key**, and open your private key file.
2. Click **Save private key** and save the file, for example as `my_key.ppk`.

![](images/puttygen_conversion.webp)

Then set up FileZilla:

1. Go to **Settings**, **Connection**, **SFTP** and add your private key, or the `.ppk` file if you converted it.

   ![=628px](images/filezilla_setting.webp)

2. Open the **Site Manager** and create a site with the protocol **SFTP** and the host, port and user from the dialog.

   ![=798px](images/filezilla_site_setting.webp)

3. Connect. The first time, FileZilla asks whether you trust the host key. Click **OK**.

<a id="for-visual-studio-code"></a>

## Work in Visual Studio Code

You can edit files and run code in the session from the Visual Studio Code on your computer. Install its [Remote Development extension pack](https://aka.ms/vscode-remote/download/extension) first.

1. In the app launcher of the session, click **Visual Studio Code (Desktop)**.
2. Copy the **Visual Studio Code remote SSH password**.
3. Click **Open local Visual Studio Code**. It starts and asks for the password.
4. Paste the password. The window now shows `/home/work` of the session.

If the password does not load, run `cat /home/work/.password` in the terminal of the session.

### Connect without the button

1. In the same dialog, copy the block that starts with `Host bai-vscode`.
2. Paste it into the file `~/.ssh/config`, or `C:\Users\<user name>\.ssh\config` on Windows.
3. In Visual Studio Code, open **View**, **Command Palette...** and run **Remote-SSH: Connect to Host...**.
4. Select `bai-vscode`. If it asks for a password, use the one from the dialog.

![](images/vscode_remote_ssh_select_host.webp)

The port can change, so if the connection fails later, delete the old block from the file and paste the new one.

<a id="connection-errors"></a>

## Connection errors

If the connection cannot be opened, a notification says why. Wait a moment and click the app again. If the same message stays, do what the table says. If you ask your administrator for help, name the [resource group](sessions_all.md#environments-and-resource-allocation) of your session.

| Message | What it means | What to do |
|---|---|---|
| **Could not connect to the app.** | Your browser cannot reach the App Proxy, the server that relays the connection. | Check your network. Then ask your administrator to check that the App Proxy is running and that the **App Proxy Server Address** is right. If the WebUI uses HTTPS, the App Proxy must use it too. |
| **The server did not respond (HTTP 504).** | A server on the way returned an error. The number can differ. | Tell your administrator the number. |
| **The server did not respond in time.** | The server is busy, or a firewall blocks the connection. | Ask your administrator to check the server, the App Proxy and the firewall. |
| **Proxy is not ready yet.** | The App Proxy gave no usable connection. In the desktop app, the proxy inside the app may still be starting. | In the desktop app, wait a few seconds or restart it. Otherwise ask your administrator to check the App Proxy. |
| **Proxy direct TCP connection is not supported yet** | The App Proxy of this resource group cannot relay SSH. Jupyter and the terminal still work. | Ask your administrator for an App Proxy that supports TCP. |
| **The app cannot be launched due to an invalid URL.** | The App Proxy returned an address the WebUI cannot read. | Tell your administrator. |
| **Failed to start the app service.** | The session could not start the SSH service. Often the message of the server is shown instead of this one. | Tell your administrator. |
| **Worker not available.** | The App Proxy has no server for SSH, or no free connection left. | Terminate sessions you do not need. If that does not help, ask your administrator to check the App Proxy. |
| **This session is not accessible under the current access key.** | The session has ended, or it was started with another access key. | Check that the session is still running. If it is, make the access key that started it your main access key. |

The first three messages can also appear while the session is being [saved as an image](my_environments.md#save-session-commit). Try again when that has finished.
