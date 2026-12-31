---
navTitle: SSH with the Client Package
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# SSH with the client package

On a computer without a browser, such as a server, you can connect to a session with the command-line client of Backend.AI. If you have a browser, the [**SSH / SFTP** app](sftp_to_container.md#ssh-sftp-container) is easier.

<a id="prepare-backendai-client-package"></a>

## Install the client

The client must have the same version as your server. To see the version, click your name in the upper-right corner of the WebUI and then **About Backend.AI**. Use the number after **Backend.AI Cluster**, not the one of the Web UI.

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### Install it with pip

The current client needs Python 3.13. Newer versions of Python do not work yet. The [client documentation](https://client-py.docs.backend.ai) covers other versions of the client. If your server is older, replace `python3.13` below with the Python version its client needs.

```bash
export VERSION="<version of your server>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

The user menu of the WebUI has **Downloads**, unless your administrator turned it off. Its **CLI** tab shows the install commands with your version filled in. The `export` lines below them log in with an access key instead; leave them out if you follow the steps here.

The tab also offers the client as one file for Linux and for Macs with Apple Silicon, which needs no Python. This file is normally the newest version, so check that it fits your server. Make the file executable with `chmod +x` and run it in place of `backend.ai`.

<a id="prepare-with-docker-image"></a>

### Run it with Docker

Normally, [install the client with pip](#prepare-directly-from-host-with-a-python-virtual-environment). This image exists for some versions only. If Docker reports that it cannot find the image, use pip.

```bash
export VERSION="<version of your server>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

Follow the steps below inside the container. The container and the files in it are deleted when you leave it. To use [your own SSH and SCP commands](#use-your-own-ssh-and-scp-commands), install the client with pip instead: they cannot reach a tunnel in the container.

<a id="setting-up-server-connection-for-cli"></a>

## Log in

1. Create a file named `.env` in the folder where you run the client. Use the address you open in the browser for the WebUI, without the path after it, for example `https://webui.example.com`:

   ```bash
   BACKEND_ENDPOINT_TYPE=session
   BACKEND_ENDPOINT="<address of the WebUI>"
   ```

2. Log in with the email address and password you use in the WebUI:

   ```shellsession
   $ backend.ai login
   User ID: user@example.com
   Password:
   ✓ Login succeeded.
   ```

<a id="sshscp-connection-to-computation-session"></a>

## Connect to a session

You need the name of a running session. In these examples it is `my-session`. You find the name on the **Sessions** page. To keep the files you copy, start the session with a [mounted folder](sessions_all.md#data-and-storage).

To open a shell in the session, run this command. It works without a registered key.

```bash
backend.ai ssh my-session
```

If you registered a public key in the [user settings](my_account.md#user-ssh-keypair-management), add the path of your private key:

```bash
backend.ai ssh my-session -i ~/.ssh/id_ed25519
```

<a id="use-your-own-ssh-and-scp-commands"></a>

### Use your own SSH and SCP commands

The private key must belong to the public key you registered in the [user settings](my_account.md#user-ssh-keypair-management). Register the key before you start the session.

1. Open a tunnel to the session on port 9922 of your computer, and leave it running:

   ```bash
   backend.ai app my-session sshd -b 9922
   ```

2. In another terminal, connect to that port as the user `work`:

   ```bash
   ssh -i ~/.ssh/id_ed25519 -p 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     work@127.0.0.1
   ```

3. To copy a file into a mounted folder, use `scp` with the same port. Replace `myfolder` with the name of your folder:

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. When you are done, press `Ctrl+C` in the first terminal to close the tunnel.
