---
navTitle: Deployment Configuration Files
---

<a id="custom-runtime-config-files"></a>

# Deployment configuration files

You can keep the settings of a deployment as files in the model folder, next to the model. Whoever deploys the folder then has less to set. There are two files, and both are optional.

| File | What it says |
|---|---|
| `model-definition.yaml` | How your server is started and checked: command, port, health check |
| `deployment-config.yaml` | What it runs on: image, resources, environment variables |

Only runtimes that read files from the model folder use them, such as **Custom**. vLLM and SGLang ignore both.

<a id="model-definition-guide"></a>

## Write a model definition file

This example starts a small web server and checks it every 10 seconds:

```yaml
models:
  - name: "simple-http-server"
    model_path: "/models"
    service:
      start_command:
        - python
        - -m
        - http.server
        - --directory
        - /models
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 1800.0
```

1. Save your version as `model-definition.yaml`. The name `model-definition.yml` works too.
2. [Upload it](#uploading-model-definition-file-to-model-type-folder) to the top level of the model folder.
3. [Create a deployment](deployment.md#create-deployment) if you have none, and [add a revision](deployment.md#add-revision), the settings it runs with. Choose the **Custom** runtime, and leave **Command**, **Port** and the pre-start actions empty.
4. On the deployment's page, wait for the banner **Deployment is ready**. If it does not appear, see [If a deployment does not start](deployment_manage.md#deployment-does-not-start).

For a file with another name or in another place, enter its path in [Model Definition File Path](deployment_settings.md#advanced-settings).

<a id="model-definition-fields"></a>

### Fields

| Field | Required | Meaning |
|---|---|---|
| `name` | yes | The name of the model |
| `model_path` | yes | Where the replica finds the model folder. It is `/models`, unless you change **Mount Destination For Model Folder**. |
| `service` | to serve the model | Holds the fields below |
| `service.start_command` | yes | The command that starts your server, as text or as a list. It runs through `service.shell`. In a list, characters such as `$` and `&&` are passed on as plain text. |
| `service.shell` | no | The shell that runs the command, `/bin/bash` if you leave it out. It must exist in the image. To run the command without a shell, write `shell: ""`. |
| `service.port` | yes | The port your server listens on |
| `service.pre_start_actions` | no | [Actions](#prestart-actions) that run before the server starts, one after another |
| `service.health_check` | no | Holds the fields below. Without it, replicas are not checked. |

Under `health_check`:

| Field | Default | Meaning |
|---|---|---|
| `path` | required | The path that is called, for example `/health` |
| `interval` | 10 | Seconds between two checks |
| `max_retries` | 10 | Failed checks in a row after which a replica counts as unhealthy |
| `max_wait_time` | 15 | Seconds to wait for one answer |
| `expected_status_code` | 200 | The HTTP status of a healthy answer |
| `initial_delay` | 1800 | Seconds a starting replica has to pass its first check. Failed checks do not count until then. If it does not pass in time, it is stopped. Raise it for a model that takes longer to load. |

<a id="understanding-health-check-behavior"></a>

### What a health check does

Users' requests go only to replicas that accept connections. A replica that accepts connections but does not answer can still get requests until it is stopped. A replica that fails too often in a row counts as unhealthy. It is then stopped and replaced by a new one, usually within a minute, unless an administrator has set this differently for the resource group.

![](images/health_check_app_proxy.svg)

Each replica goes through these states:

![](images/health_check_state_machine.svg)

The state on the screen does not decide whether a replica gets requests. An unhealthy replica can still get them until it is stopped.

<a id="time-to-unhealthy"></a>

This is how long it takes until a replica that does not answer is stopped or counts as unhealthy:

| When | After | Default |
|---|---|---|
| It never passed a check | `initial_delay`; the replica is stopped | 30 minutes |
| It was healthy before | About `interval × max_retries` if each check fails at once, for example because the server has stopped. Longer if the server hangs, because each check then waits for `max_wait_time`. The replica counts as unhealthy. | About 100 seconds, or a few minutes if the server hangs |

<a id="prestart-actions"></a>

### Pre-start actions

Write the actions under `service`. Each one has a name in `action` and its arguments in `args`:

```yaml
models:
  - name: "my-model"
    model_path: "/models"
    service:
      pre_start_actions:
        - action: mkdir
          args:
            path: /models/tmp
      start_command: "python /models/server.py"
      port: 8000
```

| Action | What it does | Arguments |
|---|---|---|
| `write_file` | Writes a file. An existing file with that name is always replaced. | `filename`, `body` (a list of lines), `mode` (permissions, `644` if left out) |
| `write_tempfile` | Writes a file with a temporary name that ends in `.py`. If another action needs the file, use `write_file`, where you choose the name. | `body` (the content as text), `mode` (`644` if left out) |
| `run_command` | Runs a command that ends by itself, for example to prepare data | `command` as a list, for example `["python3", "/models/prepare.py"]` |
| `mkdir` | Creates a folder | `path` |
| `log` | Writes a message to the log | `message`, `debug` (`true` for a debug message) |

<a id="service-definition-file"></a>

## Set defaults with deployment-config.yaml

1. Save a file like this one as `deployment-config.yaml`:

   ```yaml title="deployment-config.yaml"
   image: "example.com/model-server:latest"
   architecture: "x86_64"

   resource_slots:
     cpu: 4
     mem: "16gb"
     "cuda.shares": "0.5"

   environ:
     MODEL_NAME: "example-model-name"

   resource_opts:
     shmem: "8g"
   ```

2. [Upload it](#uploading-model-definition-file-to-model-type-folder) to the top level of the model folder.
3. [Deploy the folder with a preset](deployment.md#quick-deploy) whose runtime reads these files. In **Advanced Mode**, the image, CPU, memory and shared memory in the file are not used, because the form always sends its own.

| Field | Meaning |
|---|---|
| `image` | The full name of the image, as it is registered on this server. The ⓘ button next to a preset shows the name of the preset's image. For others, ask your administrator. It counts only together with `architecture`. |
| `architecture` | The CPU architecture of the image, for example `x86_64` or `aarch64` |
| `resource_slots` | Resources for each replica: `cpu`, `mem` with a unit, and accelerators such as `"cuda.shares"` (parts of a GPU) or `"cuda.device"` (whole GPUs). Put quotes around a name that contains a dot. |
| `environ` | Environment variables. Every value must be text, so put quotes around numbers. |
| `resource_opts` | More options, such as `shmem` for the size of the shared memory |

If the file has a syntax error or a value of the wrong type, no revision can be created from the folder. If you deployed the folder with a preset, a deployment without a revision stays in the list. Delete it, correct the file and deploy again.

<a id="deployment-config-priority"></a>

### Which value counts

If a value is set in more than one place, the later one in this list counts:

1. The deployment preset
2. `deployment-config.yaml`
3. What you enter when you add the revision, or send through the API

`resource_slots`, `resource_opts` and `environ` are combined entry by entry. An entry you do not set again keeps its value.

The command and the port that you enter when you add the revision are used instead of those in `model-definition.yaml`.

A `service-definition.toml` file from an older setup is still read if there is no `deployment-config.yaml`. Use `deployment-config.yaml` for new folders.

<a id="uploading-model-definition-file-to-model-type-folder"></a>

## Upload the files

1. If you have no model folder yet, [create one](vfolder.md#create-storage-folder) with **Usage Mode** set to **Models**.
2. On the **Data** page, set the **Usage Mode** filter to **Models** to find the folder, then click its name.
3. [Upload the files](vfolder.md#explore-folder) to the top level of the folder.

![](images/model_definition_file_upload.webp)

You can also edit the files there. The editor of the WebUI shows mistakes in their structure, and asks before it saves a file that has some. A change to a file does not reach a deployment that is already running. To use the new values, [add a revision](deployment.md#add-revision).
