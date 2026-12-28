---
navTitle: Overview
---

# Overview

With Backend.AI, many people share the same servers and GPUs. You start an environment with the tools you need, work in it from your browser, and give the resources back when you are done. Backend.AI WebUI is where you do all this. It runs in a browser or as a [desktop app](installation.md#install-the-desktop-app).

To see it in practice, follow the [Quickstart](quickstart.md#quickstart-log-in). To look up a word, read on.

<a id="who-can-do-what"></a>

## Who can do what

People use the WebUI in one of three roles:

| You are | What you can do |
|---|---|
| A user | Run your own sessions, keep your own folders and deploy models, in the projects you belong to |
| A project admin | Also manage the users, sessions, folders and deployments of a project. See [Project Settings](project_admin.md#project-admin-features). |
| A superadmin | Manage everything on the server. See [Admin Console](admin_menu.md#admin-features). |

A domain admin has no pages of its own in the WebUI.

<a id="key-concepts"></a>

## Key concepts

### Where you work

| Term | What it is |
|---|---|
| **Compute session** | An isolated environment on a server where your code runs. It is like a Linux computer of your own that you use for a while. Its files are deleted with it, except those in a mounted folder. |
| **Image** | What a session starts with: the operating system, Python and frameworks such as PyTorch. There are images for different versions, so you do not install them yourself. |
| **App** | A program you open in a session from the browser, such as Jupyter Notebook or a terminal |
| **Storage folder** | A place for files that must stay when a session ends. You mount it in a session to use it there. It is also called a virtual folder, or vfolder. |
| **Deployment** | A model that runs at an address, so that people and programs can use it |

### What you belong to

| Term | What it is |
|---|---|
| **Project** | A group of people who work together. Sessions and deployments always belong to one project. You can be in several. |
| **My Project** | A project of your own, for work that you do not share |
| **Domain** | The organization that the projects belong to, such as a company. You are in one domain. |

### What your work runs on

| Term | What it is |
|---|---|
| **Agent** | A server that runs sessions |
| **Resource group** | Agents that are managed together, for example all servers with the same GPU. You choose one when you start a session. |
| **Resource policy** | The limits set by your administrator: how much you, your keypair or your project can use at the same time |
| **Resource preset** | A ready-made set of CPU, memory and GPU to choose when you start a session |
| **Fractional GPU** | A part of a GPU, so that several sessions [share one](resource_sharing.md#gpu-virtualization-and-fractional-gpu-allocation). It needs the Enterprise edition. |

### How programs log in

| Term | What it is |
|---|---|
| **Keypair** | An access key and a secret key. Programs use them [instead of your password](my_account.md#my-keypair-information). |
