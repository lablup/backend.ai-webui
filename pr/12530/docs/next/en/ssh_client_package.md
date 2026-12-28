---
navTitle: SSH with the Client Package
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# Establish SSH connection with Backend.AI client package

This document describes how to establish an SSH connection to a compute session
in environments where a graphical user interface (GUI) cannot be used.

Typically, GPU nodes that runs compute sessions (containers) cannot be accessed
directly from the outside. Therefore, in order to establish an SSH or sFTP
connection to a compute session, a local proxy that creates a tunnel needs to be
launched to relay the connection between the user and the session. Using the
Backend.AI Client package, this process is relatively simple to configure.

<a id="prepare-backendai-client-package"></a>

## Prepare Backend.AI client package

<a id="prepare-with-docker-image"></a>

### Prepare with Docker image

The Backend.AI Client package is available as a Docker image. You can pull the
image from the Docker Hub with the following command:

```bash
docker pull lablup/backend.ai-client

# If you want to use the specific version, you can pull the image with the following command:
docker pull lablup/backend.ai-client:${VERSION}
```

The version of Backend.AI server can be found in "About Backend.AI" menu that
appears when you click on the person icon on the top right corner of the Web UI.

![=350px](images/check_backend_server_version.webp)

Run the Docker image with the following command:

```bash
docker run --rm -it lablup/backend.ai-client bash
```

Check if `backend.ai` command is available in the container. If it is
available, the help message will be displayed.

```bash
backend.ai
```

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### Prepare directly from host with a Python virtual environment

If you cannot or do not want to use Docker, you can install the Backend.AI Client
package directly on your host machine. Prerequisites are:

- The required version of Python may vary depending on the Backend.AI Client
  version. You can check the compability matrix at
  https://github.com/lablup/backend.ai#python-version-compatibility.
- `clang` compiler might be needed
- `zstd` package might be needed if you are using `indygreg` Python binary.

It is recommended to use a Python virtual environment to install the packages.
One way is to use the statically-built Python binary from the `indygreg`
repository. Download the binary that matches your local machine architecture
from the following page and unzip it.

- https://github.com/indygreg/python-build-standalone/releases
- If you are using a popular x86-based Ubuntu environment, you can download and
  extract it as follows:

  ```bash
  $ wget https://github.com/indygreg/python-build-standalone/releases/download/20240224/cpython-3.11.8+20240224-x86_64-unknown-linux-gnu-pgo-full.tar.zst
  $ tar -I unzstd -xvf *.tar.zst
  ```

After unarchiving the binary, `python` directory will be created under the
current directory. You can check the version of the downloaded Python by running
the following command.

```shellsession
$ ./python/install/bin/python3 -V
Python 3.11.8
```

To avoid affecting other Python environments on the system, it is recommended to
create a separate Python virtual environment. When you run the following
command, a Python virtual environment will be created under the directory
`.venv.`.

```bash
./python/install/bin/python3 -m venv .venv
```

Activate the virtual environment. Since a new virtual environment has been
activated, only the `pip` and `setuptools` packages will be installed when
you run the `pip list` command.

```shellsession
$ source .venv/bin/activate
(.venv) $ pip list
Package    Version
---------- -------
pip        24.0
setuptools 65.5.0
```

Now, install the Backend.AI Client package. Install the client package according
to the server version. Here, we assume that the version is 23.09. If an
installation-related error occurs with the `netifaces` package, you may need to
lower the versions of `pip` and `setuptools`. Check if the `backend.ai`
command is available.

```bash
(.venv) $ pip install -U pip==24.0 && pip install -U setuptools==65.5.0
(.venv) $ pip install -U backend.ai-client~=23.09
(.venv) $ backend.ai
```

<a id="setting-up-server-connection-for-cli"></a>

## Setting up server connection for CLI

Create a `.env` file and add the following content. Use the same address for
`webserver-url` that you use to connect to the Web UI service from your
browser.

```bash
BACKEND_ENDPOINT_TYPE=session
BACKEND_ENDPOINT=<webserver-url>
```

Run the following CLI command to connect to the server. Enter the email and
password that you use to log in from your browser. If everything goes well, you
will see the message `Login succeeded`.

```shellsession
$ backend.ai login
User ID: myuser@test.com
Password:
✓ Login succeeded.
```

<a id="sshscp-connection-to-computation-session"></a>

## SSH/SCP connection to computation session

Create a compute session from the browser by mounting the folder where you want
to copy the data. You can create the session using CLI as well, but for
convenience, let's assume that you have created it from the browser. Remember
the name of the created compute session. Here, we assume it is
`ibnFmWim-session`.

If you simply want to SSH, execute the following command:

```shellsession
$ backend.ai ssh ibnFmWim-session
∙ running a temporary sshd proxy at localhost:9922 ...
work@main1[ibnFmWim-session]:~$
```

If you want to explicitly run the ssh command with your own SSH private key, you
need to first run the following command to launch a local proxy service that
relays connection from the local machine to the computation session. You can
specify the port (9922) to use on the local machine with the b option.

```shellsession
$ backend.ai app ibnFmWim-session sshd -b 9922
∙ A local proxy to the application "sshd" provided by the session "ibnFmWim-session" is available at:
tcp://127.0.0.1:9922
```

Open another terminal window on your local machine. Use the private key of the
keypair you registered in [SSH Keypair Management](my_account.md#user-ssh-keypair-management)
to SSH as follows. Since you launched the local proxy on port 9922, the
connection address should be 127.0.0.1 and the port should be 9922. Use the
user account `work` for the connection.

```shellsession
$ ssh \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-p 9922 \
work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
work@
```

Similarly, you can use the `scp` command to copy files. In this case, you
should copy the files to the mounted folder within the compute session to
preserve them even after the session has been terminated.

```shellsession
$ scp \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-P 9922 \
test_file.xlsx work@127.0.0.1:/home/work/myfolder/
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
test_file.xlsx
```

When all the tasks are completed, press `Ctrl-C` on the first terminal to
cancel the local proxy service.
