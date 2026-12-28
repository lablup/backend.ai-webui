---
navTitle: Cluster Sessions
---

<a id="backendai-cluster-compute-session"></a>

# Cluster sessions

A cluster session is one session that runs on several containers, so that you can train or compute on more resources than one container has. The containers share a private network and the folders you mount, and can log in to each other over SSH without any setup.

One container is the main one, `main1`. The others are numbered: `sub1`, `sub2`, `sub3`.

![](images/overview_cluster_session.webp)

In the figure, session X is spread over several agents (the servers that run sessions), and session Z runs on one agent. Session Y has only one container, so it is not a cluster session.

A cluster session gives you the containers and the network. Your code has to divide the work itself, with a library such as PyTorch or TensorFlow distributed training or Horovod.

<a id="use-of-backendai-cluster-compute-session"></a>

## Start a cluster session

1. [Start a new session](sessions_all.md#start-a-new-session) as usual and mount a folder for your data and code. Other files, and packages you install in `main1`, are not in the other containers.
2. In **Resource Allocation**, set the resources of one container. Every container gets the same amount: with 4 CPU cores and three containers, the session uses 12 cores. Accelerators can be set only in whole numbers.
3. In **Cluster Mode**, select a mode:
   - **Single Node**: all containers run on one agent, so they exchange data fast. If no agent has room for all of them, the session stays **PENDING**. In that case, terminate it and start a new session with fewer resources or with **Multi Node**.
   - **Multi Node**: each container is placed by itself, on one or several agents. Choose this when one agent is too small. It is selected at first.
4. Below **Cluster Mode**, set the number of containers, including the main one. With 1, you get a normal session. Your administrator sets the maximum. If you cannot change the number, only one container is allowed.
5. Launch the session.

The containers are listed under **Kernels** in the session detail panel.

## Work in the containers

Apps and the [terminal](session_apps.md#use-web-terminal) open in `main1`. From `main1`, log in to another container by its name:

```bash
ssh sub1
```

![=427px](images/terminal_on_sub1_container.webp)

There is no firewall between the containers.

Start your program in every container. It can read the shape of the cluster from the environment variables below. As the rank of a container, use `BACKENDAI_CLUSTER_LOCAL_RANK`.

| Variable | Value | Example |
|---|---|---|
| `BACKENDAI_CLUSTER_HOST` | Name of this container | `main1` |
| `BACKENDAI_CLUSTER_HOSTS` | Names of all containers. The order can differ between sessions. | `main1,sub1,sub2` |
| `BACKENDAI_CLUSTER_IDX` | Number of this container within its role. `main1` and `sub1` both have `1`, so do not use it as a rank. | `1` |
| `BACKENDAI_CLUSTER_LOCAL_RANK` | Rank of this container in the whole session. It starts at `0`, and `main1` has `0`. | `0` |
| `BACKENDAI_CLUSTER_ROLE` | Role of this container | `main` |
| `BACKENDAI_CLUSTER_SIZE` | Number of containers | `3` |
| `BACKENDAI_KERNEL_ID` | ID of this container | `3614fdf3-0e04-...` |
| `BACKENDAI_SESSION_ID` | ID of the session, the same in every container | `cb8ca604-639e-...` |

<a id="see-logs-per-container"></a>

## Read the log of one container

In the session detail panel, click **See Container Logs** and select the container at the top of the dialog. You can also click the log icon beside a hostname under **Kernels**.
