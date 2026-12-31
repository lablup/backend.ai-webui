---
navTitle: GPU Sharing and Scheduling
---

# GPU Sharing and Scheduling

<a id="gpu-virtualization-and-fractional-gpu-allocation"></a>

## GPU virtualization and fractional GPU allocation

Backend.AI supports GPU virtualization technology which allows single physical
GPU can be divided and shared by multiple users simultaneously. Therefore, if
you want to execute a task that does not require much GPU computation
capability, you can create a compute session by allocating a portion of the GPU.
The amount of GPU resources that 1 fGPU actually allocates may vary from system
to system depending on administrator settings. For example, if the administrator
has set one physical GPU to be divided into five pieces, 5 fGPU means 1 physical
GPU, or 1 fGPU means 0.2 physical GPU. If you set 1 fGPU when creating a compute
session, the session can utilize the streaming multiprocessor (SM) and GPU
memory equivalent to 0.2 physical GPU.

In this section, we will create a compute session by allocating a portion of
the GPU and then check whether the GPU recognized inside the compute
container really corresponds to the partial physics GPU.

First, let's check the type of physical GPU installed in the
host node and the amount of memory. The GPU node used in this guide is equipped
with a GPU with 8 GB of memory as in the following figure. And through the
administrator settings, 1 fGPU is set to an amount equivalent to 0.5 physical
GPU (or 1 physical GPU is 2 fGPU).

![=722px](../images/host_gpu.webp)

Now let's go to the Sessions page and create a compute session by allocating 0.5
fGPU as follows:

![=740px](../images/session_launch_dialog_with_gpu.webp)

In the AI Accelerator panel of the session list, you can see that
0.5 fGPU is allocated.

![](../images/session_list_with_gpu.webp)

Now, let's connect directly to the container and check if the allocated GPU
memory is really equivalent to 0.5 units (~2 GB). Let's bring up a web
terminal. When the terminal comes up, run the `nvidia-smi` command. As you can
see in the following figure, you can see that about 2 GB of GPU memory is
allocated. This shows that the physical GPU is actually divided into quarters and allocated inside the
container for this compute session, which is not possible by a way like PCI passthrough.

![](../images/nvidia_smi_inside_container.webp)

Let's open up a Jupyter Notebook and run a simple ML training code.

![](../images/mnist_train.webp)

While training is in progress, connect to the shell of the GPU host node and
execute the `nvidia-smi` command. You can see that there is one GPU attached
to the process and this process is occupying about 25% of the resources of the
physical GPU. (GPU occupancy can vary greatly depending on training code and GPU
model.)

![=717px](../images/host_nvidia_smi.webp)

Alternatively, you can run the `nvidia-smi` command from the web terminal to query the GPU usage history inside the container.

<a id="automated-job-scheduling"></a>

## Automated job scheduling

Backend.AI server has a built-in self-developed task scheduler. It automatically
checks the available resources of all agent nodes and delegates the request to
create a compute session to the agent that meets the user's resource request.
In addition, when resources are insufficient, the user's request to create a
compute session is registered as a PENDING state in the job queue. Later, when
the resources become available again, the pended request is resumed to
create a compute session.

You can check the operation of the job scheduler in a simple way from the
user WebUI. When the GPU host can allocate up to 2 fGPUs,
let's create 3 compute sessions at the same time requesting
allocation of 1 fGPU, respectively. In the Environments & Resource Allocation
step of the session launcher, set AI Accelerator to 1. Then, on the Confirm and
Launch step, open the menu next to the Launch button and select Launch Multiple
Sessions. Set Number of sessions to 3 and click Start, and the three sessions
are requested at the same time. This is the situation that 3 sessions requesting a
total of 3 fGPUs are created when only 2 fGPUs exist.

![=560px](../images/session_launch_dialog_2_sessions.webp)

Wait for a while and you will see three compute sessions being listed.
If you look closely at the Status panel, you can see that two of the
three compute sessions are in RUNNING state, but the other compute session
remains in PENDING state. This PENDING session is only registered in the
job queue and has not actually been allocated a container due to insufficient
GPU resources.

![](../images/pending_session_list.webp)

Now let's destroy one of the two sessions in RUNNING state. Then you can see
that the compute session in PENDING state is allocated resources
by the job scheduler and converted to RUNNING state soon. In this way, the job
scheduler utilizes the job queue to hold the user's compute session requests
and automatically process the requests when resources become available.

![](../images/pending_to_running.webp)
