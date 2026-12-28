---
navTitle: ภาคผนวก
---

# ภาคผนวก

ดูว่า Backend.AI รองรับอะไรบ้าง และอ่านเรื่องส่วนอื่น ๆ ได้จากที่ใด

<a id="backend-ai-feature-details"></a>

## รายละเอียดฟีเจอร์ของ Backend.AI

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

## ติดตั้งเซิร์ฟเวอร์ Backend.AI

คู่มือนี้อธิบายเฉพาะ WebUI ดูวิธีติดตั้งและดูแลเซิร์ฟเวอร์ได้ใน[เอกสาร Backend.AI](https://docs.backend.ai/en/latest/) (ภาษาอังกฤษ)

<a id="references"></a>

## เอกสารอ้างอิง

- [เอกสาร Backend.AI](https://docs.backend.ai/en/latest/) (ภาษาอังกฤษ): การติดตั้งและดูแลเซิร์ฟเวอร์
- [Client SDK สำหรับ Python](https://client-py.docs.backend.ai/en/latest/) (ภาษาอังกฤษ): การใช้ Backend.AI จาก Python และบรรทัดคำสั่ง
- [รีลีสของ WebUI](https://github.com/lablup/backend.ai-webui/releases) (ภาษาอังกฤษ): สิ่งที่เปลี่ยนแปลงในแต่ละเวอร์ชัน
