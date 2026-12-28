---
navTitle: SSH with the Client Package
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# SSH with the client package

On a computer without a browser, such as a server, you can connect to a session with the command-line client of Backend.AI. If you have a browser, the [**SSH / SFTP** app](sftp_to_container.md#ssh-sftp-container) is easier.

<a id="prepare-backendai-client-package"></a>

## Install the client

The client must have the same version as your server. To see the version, click your user icon at the top right of the WebUI and then **About Backend.AI**.

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### Install it with pip

The current client needs Python 3.13. The [client documentation](https://client-py.docs.backend.ai) covers other versions.

```bash
export VERSION="<version of your server>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

If your administrator allows it, the user menu of the WebUI has **Downloads**. Its **CLI** tab shows these commands with your version filled in, and offers the client as one file that needs no Python.

<a id="prepare-with-docker-image"></a>

### Run it with Docker

```bash
export VERSION="<version of your server>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

<a id="setting-up-server-connection-for-cli"></a>

## Log in

1. Create a file named `.env` in the folder where you run the client. Use the address you open in the browser for the WebUI:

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

You need the name of a running session. In these examples it is `my-session`. To keep the files you copy, start the session with a [mounted folder](sessions_all.md#data-and-storage).

To open a shell in the session:

```bash
backend.ai ssh my-session
```

### Use your own SSH and SCP commands

The private key must belong to the public key you registered in the [user settings](my_account.md#user-ssh-keypair-management).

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

3. To copy a file into a mounted folder, use `scp` with the same port:

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. When you are done, press `Ctrl-C` in the first terminal to close the tunnel.
