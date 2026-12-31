---
navTitle: GPU Sharing and Scheduling
---

# GPU sharing and scheduling

You can run a small job on a part of a GPU, and start more sessions than there are free resources for. The rest wait and start when enough resources are free.

<a id="gpu-virtualization-and-fractional-gpu-allocation"></a>

## Use a part of a GPU

If your administrator divided the GPUs, the [launcher](sessions_all.md#start-a-new-session) offers **fGPU** (fractional GPU) under **AI Accelerator**. Enter the amount you need, such as `0.5`. Your administrator may allow only certain steps, and a [cluster session](cluster_session.md#backendai-cluster-compute-session) takes whole numbers only.

If you see no **AI Accelerator** field, choose a resource preset with fGPU.

How much one fGPU is depends on the settings of your administrator, so ask them if you need a certain amount of GPU memory. If a GPU is divided into 2 fGPU, 0.5 fGPU is a quarter of it. On a GPU with 8 GB, your session then gets about 2 GB of GPU memory and a quarter of its computing units.

To check what your session got, run this command in its [terminal](session_apps.md#use-web-terminal):

```bash
nvidia-smi
```

![](images/nvidia_smi_inside_container.webp)

The output shows only the part your session got: the number on the right of **Memory-Usage**, 2 GB in this example.

<a id="automated-job-scheduling"></a>

## Let sessions wait for free resources

You do not have to wait for resources before you start a session. If they are short, the session stays **PENDING**, and the scheduler starts it when enough resources are free. Your administrator can limit how long a session may wait. After that time the session is ended, and you have to start a new one.

For example, there are 2 fGPU free and you start three sessions with 1 fGPU each:

1. Two sessions are **RUNNING**. The third one is **PENDING**.

   ![](images/pending_session_list.webp)

2. When you terminate one of the two, the third one starts by itself.

If a session waits longer than you expect, its [scheduling history](session_page.md#session-scheduling-history) tells you why.
