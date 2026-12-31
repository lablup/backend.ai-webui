---
navTitle: Deployment Configuration Files
---

<a id="custom-runtime-config-files"></a>

# Configuration files for custom runtime

<a id="model-definition-guide"></a>

## Creating a model definition file

:::note
You can configure the model definition file name. But if you don't
input any other input field in model definition file path, then the system will
regard it as `model-definition.yml` or `model-definition.yaml`.
:::

The model definition file contains the configuration information
required by the Backend.AI system to automatically start, initialize,
and scale the inference session. It is stored in the model type folder
independently from the container image that contains the inference
service engine. This allows the engine to serve different models based on
specific requirements and eliminates the need to build and deploy a new
container image every time the model changes. By loading the model
definition and model data from the network storage, the deployment
process can be simplified and optimized during automatic scaling.

The model definition file follows the following format:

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
        - /home/work
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 60.0
```

**Key-Value Descriptions for Model Definition File**

:::note
Fields without "(Required)" mark are optional.
:::

- `name` (Required): Defines the name of the model.
- `model_path` (Required): Addresses the path of where model is defined.
- `service`: Item for organizing information about the files to be served
  (includes command scripts and code).

   - `pre_start_actions`: Actions to be executed before the `start_command`. These actions
     prepare the environment by creating configuration files, setting up directories, or
     running initialization scripts. Actions are executed sequentially in the order defined.

      - `action`: The type of action to perform. See [Prestart Actions](#prestart-actions)
        for available action types and their parameters.
      - `args`: Action-specific parameters. Each action type has different required arguments.

   - `start_command` (Required): Specify the command to be executed in model serving.
     Can be a string or a list of strings.
   - `port` (Required): Container port for the model service (e.g., `8000`, `8080`).
   - `health_check`: Configuration for periodic health monitoring of the model service.
     When configured, the system automatically checks if the service is responding correctly
     and removes unhealthy instances from traffic routing.

      - `path` (Required): HTTP endpoint path for health check requests (e.g., `/health`, `/v1/health`).
      - `interval` (default: `10.0`): Time in seconds between consecutive health checks.
      - `max_retries` (default: `10`): Number of consecutive failures allowed before marking
        the service as `UNHEALTHY`. The service continues receiving traffic until this threshold is exceeded.
      - `max_wait_time` (default: `15.0`): Timeout in seconds for each health check HTTP request.
        If no response is received within this time, the check is considered failed.
      - `expected_status_code` (default: `200`): HTTP status code that indicates a healthy response.
        Common values: `200` (OK), `204` (No Content).
      - `initial_delay` (default: `60.0`): Time in seconds to wait after container creation
        before starting health checks. This allows time for model loading, GPU initialization,
        and service warmup. Set higher values for large models (e.g., `300.0` for 70B+ LLMs).

**Understanding Health Check Behavior**

The health check system monitors individual model service containers and automatically
manages traffic routing based on their health status.

**① AppProxy: Traffic Routing Control**

![](images/health_check_app_proxy.svg)

**② Manager: Health State Management and Eviction**

![](images/health_check_state_machine.svg)

:::note
The internal health status (used for traffic routing) may not be immediately
synchronized with the status displayed in the user interface.
:::

**Time to UNHEALTHY**:

- Initial startup: `initial_delay + interval × (max_retries + 1)`

  Example with defaults: 60 + 10 × 11 = **170 seconds** (about 3 minutes)

- During operation (after healthy): `interval × (max_retries + 1)`

  Example with defaults: 10 × 11 = **110 seconds** (about 2 minutes)

<a id="prestart-actions"></a>

**Description for Service Action Supported in Backend.AI Model Serving**

- `write_file`: This is an action to create a file with the given
  file name and append control to it. the default access permission is `644`.

   - `arg/filename`: Specify the file name
   - `body`: Specify the content to be added to the file.
   - `mode`: Specify the file's access permissions.
   - `append`: Set whether to overwrite or append content to the file as `True` or `False` .

- `write_tempfile`: This is an action to create a file with
  a temporary file name (`.py`) and append content to it. If no value is specified for the mode, the default access permission is `644`.

   - `body`: Specify the content to be added to the file.
   - `mode`: Specify the file's access permissions.

- `run_command`: The result of executing a command,
  including any errors, will be returned in following format
  ( `out`: Output of the command execution, `err`: Error message if an error occurs during command execution)

   - `args/command`: Specify the command to executed as an array. (e.g. `python3 -m http.server 8080` command goes to ["python3", "-m", "http.server", "8080"] )

- `mkdir`: This is an action to create a directory by input path

   - `args/path`: Specify the path to create a directory

- `log`: This is an action to print out log by input message

   - `args/message`: Specify the message to be displayed in the logs.
   -  `debug`: Set to `True` if it is in debug mode, otherwise set to `False`.

## Uploading model definition file to model type folder

To upload the model definition file (`model-definition.yml`) to the
model type folder, you need to create a virtual folder. When creating
the virtual folder, select the `model` type instead of the default
`general` type. Refer to the section on [creating a storage folder](vfolder.md#create-storage-folder) in the Data page for
instructions on how to create a folder.

![=650px](images/model_type_folder_creation.webp)

After creating the folder, set the **Usage Mode** property of the search filter
on the Data page to **Models**, click the recently created model type folder
icon to open the folder explorer, and upload the model definition file. The
For more information on how to use the folder explorer,
please refer to the [Explore Folder](vfolder.md#explore-folder) section.

![](images/model_type_folder_list.webp)

![](images/model_definition_file_upload.webp)

<a id="service-definition-file"></a>

## Pre-configuring a deployment (`deployment-config.yaml`)

You can place a `deployment-config.yaml` file in a model folder to pre-configure the resources, environment, and runtime settings used when a deployment is created from that model. When the file is present, its values are used as **defaults**; anything you set at deployment time (in the Add Revision form or the API request) overrides them.

:::note
A `service-definition.toml` file (TOML format) in the same folder is still read as a fallback, but it is **deprecated** — use `deployment-config.yaml` for your model folders.
:::

The file is read only for runtime variants that read their configuration from the model folder, such as **Custom**. Other variants, such as `vLLM` and `SGLang`, ignore it.

`deployment-config.yaml` is **optional**: you can deploy a model without it. If the file is present but has a syntax error or a value of the wrong type, the revision cannot be created. Together with the optional `model-definition.yaml` (which describes the model and inference server), it lets administrators ship sensible defaults alongside a model.

Values are resolved in the following order, from lowest to highest priority:

1. **Deployment preset** — the values of the preset, if you use one.
2. **`deployment-config.yaml`** — overrides the preset.
3. **Deployment-time input** (Add Revision form / API request) — overrides everything.

`resource_slots`, `resource_opts`, and `environ` are merged key by key, so a key that you do not override keeps its value.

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

**Field reference**

- `image`: Full path of the container image (e.g., `example.com/model-server:latest`). Takes effect only when `architecture` is also set.
- `architecture`: CPU architecture of the image (e.g., `x86_64`, `aarch64`).
- `resource_slots`: Compute resources allocated to each replica.
   - `cpu`: Number of CPU cores (e.g., `4`, `8`).
   - `mem`: Memory amount with a unit suffix (e.g., `"16gb"`).
   - `"cuda.shares"` / `"cuda.device"`: Fractional or whole GPU allocation. Quote keys that contain a dot.
- `environ`: Environment variables passed to the inference service container.
- `resource_opts`: Additional resource options such as `shmem` (shared memory size).
