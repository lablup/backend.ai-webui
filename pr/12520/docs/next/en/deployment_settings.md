---
navTitle: Revision Settings
---

# Revision settings

These are the fields you see when you [add a revision](deployment.md#add-revision) in **Advanced Mode**, in the order of the form. A revision is one set of settings for a [deployment](deployment.md#create-deployment). Its replicas are the copies of the model that run with those settings.

<a id="add-revision-field-reference"></a>
<a id="model-folder-mount"></a>

## Model & Runtime

| Field | What it does | If you leave it empty |
|---|---|---|
| **Model Folder** | The folder with your model. Only folders whose **Usage Mode** is **Models** are listed. **Invited** marks a folder that someone shared with you from another project. | Required |
| **Mount Destination For Model Folder** | The path where the replicas find the folder. | `/models` |
| **Subpath** | A folder inside the model folder, if the replicas should see only that part. Its files are then directly under the mount destination. | The whole folder |
| **Runtime** | The program that serves the model, such as vLLM or SGLang. **Custom** runs a command of your own. | Required |

![=780px](images/add_revision_model_folder_mount.webp)

The buttons next to **Model Folder** open the folder, create a new one, and load the list again.

The runtime decides what comes next:

- A runtime that reads its settings from files in the model folder, such as **Custom**, shows [Service Configuration](#service-configuration). If you enter the command and the port there, the folder needs no file.
- Any other runtime, such as vLLM or SGLang, shows [Runtime Parameters](#runtime-parameters), if it has any.

<a id="service-configuration"></a>

## Service Configuration

Here you say how your own server is started.

| Field | What it does |
|---|---|
| **Execution** | **Shell** runs the command through a shell. **Exec** runs it without one, for example when the image has no shell. |
| **Shell** | The shell to use, `/bin/bash` at the start. It must exist in the image, or the server does not start. |
| **Command** | The command that starts your server, for example `python -m http.server 8000`. |
| **Port** | The port your server listens on, from 2 to 65535. |

Fill in both **Command** and **Port**, or neither. If both are empty, the [model definition file](deployment_files.md#model-definition-guide) in the folder is used. If you enter only a command, the port is 8000, even if the grey text in **Port** shows another one. The grey text in an empty field is the value from `model-definition.yaml`, or the default of the runtime.

If you enter a command, a port or a [pre-start action](#pre-start-actions-field), turn on [Enable Health Check](#health-check-and-pre-start-actions) here too. Otherwise the form switches the health check off, even if the file has one.

<a id="shell-operators"></a>

### Write the command

In **Shell** mode, `;`, `|`, `&&`, `$VAR` and redirection work as in a terminal:

```bash
chmod +x /setup.sh; vllm serve /models
```

In **Exec** mode they are passed to the program as plain text. Separate arguments with spaces, and put quotes around an argument that contains spaces, such as `--name "my model"`.

To pass JSON as one argument, put single quotes around it in both modes:

```bash
--override-generation-config '{"temperature": 0.7}'
```

<a id="runtime-parameters"></a>

## Runtime Parameters

The list starts empty, except for parameters an administrator has made required. The runtime uses its own defaults for everything you do not add.

1. In **Add parameter**, type a flag or a name with its value, for example `--max-model-len 8192`. You can also paste several arguments at once.
2. Press `Enter`.
3. Check **Resulting arguments** and **Resulting environment variables**. They show what the runtime will get.

![](images/service_launcher_runtime_params_vllm.webp)

Put quotes around a value with spaces or JSON, as in a terminal: `--default-chat-template-kwargs '{"thinking": true}'`. Do not use quotes for a parameter that is listed under **Resulting environment variables**, because they become part of its value.

If the server does not know a name, vLLM and SGLang get it as you typed it, marked **Custom**. Other runtimes may accept only the parameters the server knows. The form then says so.

You cannot add the revision until every required parameter has a value.

For vLLM, each argument has a **Docs** link, unless an administrator has turned on [Hide links to external sites](admin_system_settings.md#system-settings).

<a id="runtime-parameter-quotes"></a>

### How quotes are passed on

- A **Custom** argument reaches the runtime exactly as you typed it, with its quotes, in `VLLM_EXTRA_ARGS` or `SGLANG_EXTRA_ARGS`. The runtime splits it as a terminal does, so `--lora-modules a=b c=d` passes two values.
- For a parameter the server knows, one pair of quotes around the value is removed if the value is passed as an argument. If it is passed as an environment variable, the quotes stay.
- If you add a parameter whose value has to be split into several, the form turns it into a **Custom** argument by itself.

<a id="health-check-and-pre-start-actions"></a>

## Enable Health Check

With a health check, the system asks your server at regular intervals whether it works. A replica that fails too often in a row is usually stopped and replaced. The checkbox is off at the start. For **Custom**, turn it on if other people depend on the deployment, because without it a replica that hangs is not noticed. Runtimes such as vLLM and SGLang are checked even with the checkbox off, unless you add a pre-start action.

| Field | What it does | If you leave it empty |
|---|---|---|
| **Path** | The path that is called. If your server has no `/health`, enter a path that returns the **Status Code** when the server works, for example `/`. | `/health` for vLLM, SGLang and **Custom** |
| **Interval** | Seconds between two checks | 10 |
| **Max Retries** | Failed checks in a row after which a replica counts as unhealthy | 10 |
| **Max Wait Time** | Seconds to wait for one answer | 15 |
| **Status Code** | The HTTP status of a healthy answer | 200 |
| **Startup Grace Period** | Seconds a starting replica has to pass its first check. Failed checks do not count until then. A replica that does not pass in time is stopped. | 1800 for vLLM, SGLang and **Custom**, even if the grey text shows 60 |

If a large model takes longer to load, raise **Startup Grace Period**. These values also decide [how long it takes until a replica counts as unhealthy](deployment_files.md#time-to-unhealthy).

<a id="pre-start-actions-field"></a>

## Pre-Start Actions

These run in each replica before your server starts, for example to create a folder.

1. Click **Add Pre-Start Action**.
2. In **Action**, enter the name of [an action](deployment_files.md#prestart-actions), for example `mkdir`.
3. In **Args (JSON)**, enter its arguments as a JSON object, for example `{"path": "/models/tmp"}`.

<a id="revision-environments"></a>

## Environments

| Field | What it does |
|---|---|
| **Environments / Version** | The image the replicas run. The list is not limited to images that fit the runtime, and one is already selected. Check that it contains the runtime. For vLLM, look for an image with `vllm` in its name. If you are not sure, ask your administrator. |
| **Image Name (Manual)** | An image you name yourself. It is shown only if your administrator allows it. Typing here clears the choice above. |
| Environment variables | Names and values for the program in the replica. Each value is passed exactly as you type it, so quotes become part of it. |

<a id="entering-an-image-name-manually"></a>

### Name an image yourself

Enter the name as the registry has it, for example `cr.backend.ai/stable/python:3.10-ubuntu20.04`. Without an architecture, the server's default one is used. To get another one, add it after `@`: `cr.backend.ai/stable/python:3.10-ubuntu20.04@aarch64`.

The image must be registered on this server. Ask your administrator for the names. This is checked when you click **Add Revision**. If the image is not found, the revision is not created and the field shows an error.

<a id="cluster-and-resources"></a>

## Cluster & Resources

These resources are for each replica. A deployment with three replicas needs three times as much. If you did not start from a deployment preset or another revision, nothing is selected here: choose a resource preset or enter your own amounts.

| Field | What it does |
|---|---|
| **Resource Presets** | A fixed set of CPU, memory and accelerators. A preset that does not fit is disabled, and the list says why. It is not the deployment preset of **Preset Mode**. |
| CPU, memory and accelerators | Your own amounts. They are hidden if your administrator allows presets only. |
| **Cluster Mode** | Whether the containers of one replica run on one node (**Single Node**) or on several (**Multi Node**). The number under this choice is how many containers one replica uses. Leave it at 1 unless your model is spread over several. |

The resource group is not in this form. It belongs to the deployment and cannot be changed.

<a id="advanced-settings"></a>

## Advanced Settings

This section starts closed. To open it, click **Advanced Settings**.

| Field | What it does |
|---|---|
| **Model Definition File Path** | The [model definition file](deployment_files.md#model-definition-guide) to use, as a path in the model folder. If it is empty, `model-definition.yaml` is used. The field is there only for runtimes that read files from the folder, and only if your administrator allows other paths. |
| **Additional Mounts** | More folders for the replicas, for example with data. Model folders cannot be chosen here. Outside `/home/work`, do not use a path in a system folder such as `/home`, `/mnt`, `/opt`, `/tmp` or `/usr`. The form does not warn you, but the revision cannot be added. This also applies to **Mount Destination For Model Folder**. |
