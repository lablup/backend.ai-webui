---
navTitle: Appendix
---

# Appendix

<a id="multi-version-machine-learning-container-support"></a>

## Multi-version machine learning container support

Backend.AI provides variaous pre-built ML and HPC kernel images. Therefore,
users can immediately utilize major libraries and packages without having to
install packages by themselves. Here, we'll walk through an example that takes
advantage of multiple versions of the multiple ML library immediately.

Go to the Sessions page and open the session launch dialog. There may be various
kernel images depending on the installation settings.

![=700px](../images/various_kernel_images.webp)

Here, let's select the TensorFlow 2.3 environment and created a session.

![=700px](../images/session_launch_dialog_tf23.webp)

Open the web terminal of the created session and run the following Python
command. You can see that TensorFlow 2.3 version is installed.

![](../images/tf23_version_print.webp)

This time, let's select the TensorFlow 1.15 environment to create a compute
session. If resources are insufficient, delete the previous session.

![=700px](../images/session_launch_dialog_tf115.webp)

Open the web terminal of the created session and run the same Python command as
before. You can see that TensorFlow 1.15(.4) version is installed.

![](../images/tf115_version_print.webp)

Finally, create a compute session using PyTorch version 1.9.

![=740px](../images/session_launch_dialog_pytorch17.webp)

Open the web terminal of the created session and run the following Python
command. You can see that PyTorch 1.9 version is installed.

![](../images/pytorch17_version_print.webp)

Like this, you can utilize various versions of major libraries such as
TensorFlow and PyTorch through Backend.AI without unnecessary effort to install them.

<a id="backend-ai-server-installation-guide"></a>

## Backend.AI server installation guide

For Backend.AI Server daemons/services, following hardware specification should be met. For
optimal performance, just double the amount of each resources.

- Manager: 2 cores, 4 GiB memory
- Agent: 4 cores, 32 GiB memory, NVIDIA GPU (for GPU workload), > 512 GiB SSD
- Webserver: 2 cores, 4 GiB memory
- App Proxy: 2 cores, 4 GiB memory
- PostgreSQL DB: 2 cores, 4 GiB memory
- Redis: 1 core, 2 GiB memory
- Etcd: 1 core, 2 GiB memory

The essential host dependent packages that must be pre-installed before installing
each service are:

- WebUI: Operating system that can run the latest browsers (Windows, Mac
  OS, Ubuntu, etc.)
- Manager: Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- Agent: docker (≥19.03), CUDA/CUDA Toolkit (≥8, 11 recommend),
  nvidia-docker v2, Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- Webserver: Python (≥3.8), pyenv/pyenv-virtualenv (≥1.2)
- App Proxy: docker (≥19.03), docker-compose (≥1.24)
- PostgreSQL DB: docker (≥19.03), docker-compose (≥1.24)
- Redis: docker (≥19.03), docker-compose (≥1.24)
- Etcd: docker (≥19.03), docker-compose (≥1.24)

For Enterprise version, Backend.AI server daemons are installed by Lablup support team and following materials/services are provided after initial installation:

- DVD 1 (includes Backend.AI packages)
- User GUI Guide manual
- Admin GUI Guide manual
- Installation report
- First-time user/admin on-site tutorial (3-5 hours)

Product maintenance and support information: the commercial contract includes a
monthly/annual subscription fee for the Enterprise version by default. Initial
user/administrator training (1-2 times) and wired/wireless customer support
services are provided for about 2 weeks after initial installation, minor
release updater support and customer support services through online channels
are provided for 3-6 months. Maintenance and support services provided
afterwards may have different details depending on the terms of the contract.

<a id="backend-ai-feature-details"></a>

## Backend.AI feature details

**Accelerator Support**

| Category | Minimum | Dedicated features |
| --- | --- | --- |
| AMD | MI250X or later |  |
| Furiosa | Warboy / RNGD |  |
| Google | TPU |  |
| Graphcore | IPU |  |
| Groq | Groqcard |  |
| HyperAccel | LPU |  |
| Intel | Gaudi 2 and 3 | Memory usage based automatic idle resource reclamation |
| NVIDIA support | CUDA compute capability 7.5 or later<br>- Model inference: NVIDIA Hopper or later (depending on the target quantization)<br>- Model training: NVIDIA Ampere or later | (Enterprise) Fractional GPU virtualization and sharing for containers<br>Container-level multi GPU<br>Multiple CUDA library version support<br>GPUDirect storage support<br>NGC (NVIDIA GPU Cloud) image integration<br>GPU-GPU Network auto configuration |
| Rebellions           | ATOM / ATOM+ / ATOM-Max                             |                                                       |
| Sapeon               | X220 / X330                              |                                                       |
| Tenstorrent          | Wormhole                                 |                                                       |

**Other Features**

| Category | Feature |
| --- | --- |
| Scaling | On-premise installation on both bare-metal / VM |
|  | Hybrid cloud (on-premise + cloud) |
|  | Polycloud (multi-cloud federation) |
| Scheduling | Unified scheduling & monitoring with GUI admin |
|  | Per-user resource policy |
|  | Per-keypair resource policy |
|  | Per-project resource policy |
|  | Availability-slot based scheduling |
|  | (Enterprise) Utilization based resource management |
| Cluster partitioning | Resource groups by H/W spec and usage |
|                      | (Enterprise) Access control of users to resource group |
|                      | (Enterprise) Access control of project to resource group |
| Security             | Sandboxing via hypervisor/container |
|                      | Access logs for each user |
|                      | Per session (container) logs |
| UI / UX              | GUI web interface |
|                      | (Enterprise) Admin GUI web interface |
|                      | (Enterprise) MLOps pipeline web interface |
| Data management      | EFS, NFS, SMB and distributed file system (CephFS, GlusterFS, HDFS, etc) |
|                      | (Enterprise) Storage solution integration: CephFS, Dell PowerScale, IBM SpectrumScale, NetApp, PureStorage, WEKA |
|                      | Fine-grained Access control to data by user/project |
|                      | Per user/project based storage quota management* |
| Developer support    | Universal programming languages (Python, C/C++, etc) |
|                      | Interactive web apps (Terminal, Jupyter, VSCode, MLFlow, Microsoft NNI, R Studio, etc) |
|                      | Offering various type of computing sessions (Interactive, Batch, Inference) |
| For data scientists  | User running multiple versions of libraries (e.g., TensorFlow, PyTorch) |
|                      | Concurrent user of multiple versions of libraries |
|                      | Periodic update of ML libraries |
| Customer support (Enterprise) | On-site installation (bare-metal / VM) |
|                      | Configuration support (on-premise + cloud) |
|                      | Admin / user training |
|                      | Support for updating to latest version |
|                      | Priority development and escalation |
|                      | Customized container image / kernel or kernel repository |

\* ONLY Available on storage supports directory quota management
