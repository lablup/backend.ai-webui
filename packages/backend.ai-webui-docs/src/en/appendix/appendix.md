---
navTitle: Appendix
---

# Appendix

See which accelerators and features Backend.AI supports, and find the documents about the server and the Python client.

<a id="backend-ai-feature-details"></a>

## Backend.AI feature details

Features marked (Enterprise) are only in the Enterprise edition.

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

<a id="backend-ai-server-installation-guide"></a>

## Install a Backend.AI server

This manual is about the WebUI. To install and run the server, read the [Backend.AI documentation](https://docs.backend.ai/en/latest/).

<a id="references"></a>

## References

- [Client SDK for Python](https://client-py.docs.backend.ai/en/latest/): using Backend.AI from Python and from the command line
- [WebUI releases](https://github.com/lablup/backend.ai-webui/releases): what changed in each version
