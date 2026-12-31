---
navTitle: Overview
---

# Overview

With Backend.AI, many people share the same servers and GPUs. You start an environment with the tools you need, work in it from your browser, and end it to give the resources back when you are done. Backend.AI WebUI is where you do all this. It runs in a browser or as a [desktop app](installation.md#install-the-desktop-app).

To see it in practice, follow the [Quickstart](quickstart.md#quickstart-log-in). For the words used in this manual, see [Key concepts](#key-concepts).

<a id="who-can-do-what"></a>

## Who can do what

If you are an admin of the project selected in the top bar, **Project Settings** appears in the sidebar. If you are a superadmin, the menu that opens when you [click your name](header.md#user-menu) says so.

| You are | What you can do |
|---|---|
| A user | Run your own sessions, keep your own folders and deploy models, in the projects you belong to |
| A project admin | Also manage the users, sessions, folders and deployments of a project. See [Project Settings](project_admin.md#project-admin-features). |
| A superadmin | Manage everything on the server. See [Admin Console](admin_menu.md#admin-features). |

<a id="key-concepts"></a>

## Key concepts

<a id="where-you-work"></a>

### Where you work

| Term | What it is |
|---|---|
| **Compute session** | An isolated environment on a server where your code runs. It is like a Linux computer of your own that you use for a while. When it ends, only the files in a mounted folder are left. |
| **Image** | What a session starts with: the operating system, Python and frameworks such as PyTorch. They are already installed, and different images have different versions of them. |
| **App** | A program you open in a session from the browser, such as Jupyter Notebook or a terminal |
| **Storage folder** | A place for files that must stay when a session ends. You mount it in a session to use it there. It is also called a virtual folder, or vfolder. |
| **Deployment** | A model that runs at an address, so that people and programs can use it |

<a id="what-you-belong-to"></a>

### What you belong to

| Term | What it is |
|---|---|
| **Project** | A group of people who work together. Sessions, deployments and folders always belong to one project. You can be in several. |
| **My Project** | A project of your own, for work that you do not share |
| **Domain** | The organization that the projects belong to, such as a company. You are in one domain. The WebUI has no separate pages for domain admins. |

<a id="what-your-work-runs-on"></a>

### What your work runs on

| Term | What it is |
|---|---|
| **Agent** | A server that runs sessions |
| **Resource group** | Agents that are managed together, for example all servers with the same GPU. You choose one when you start a session. |
| **Resource policy** | The limits set by your administrator: how much you, your keypair or your project can use at the same time |
| **Resource preset** | A ready-made set of CPU, memory and GPU to choose when you start a session |
| **Fractional GPU** | A part of a GPU, so that several sessions [share one](resource_sharing.md#gpu-virtualization-and-fractional-gpu-allocation). It needs the Enterprise edition. |

<a id="how-programs-log-in"></a>

### How programs log in

| Term | What it is |
|---|---|
| **Keypair** | An access key and a secret key. Programs use them [instead of your password](my_account.md#my-keypair-information). |
