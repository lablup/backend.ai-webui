---
navTitle: Revision Settings
---

# Revision Settings

## Add revision: field reference

The subsections below describe revision-level fields in detail. They apply both when adding a revision manually in **Advanced Mode** and when you want to understand what each field controls.

### Model folder mount

Every revision mounts one model storage folder into each replica. The fields directly below the folder selector control where that folder appears inside the container.

![=780px](images/add_revision_model_folder_mount.webp)

- **Model Folder**: The model storage folder to mount on each replica. The folder list shows the project that owns each folder (**My Project** for your personal project). An **Invited** label marks a folder shared from a project other than the deployment's project and your personal project.
- **Mount Destination For Model Folder**: The path inside the container where the model storage folder is mounted (default: `/models`).
- **Subpath**: A subfolder inside the model folder to mount instead of the folder root. Click the field to open a directory picker and choose the subfolder from the selected model folder's directory tree. Leave it unset to mount the folder root.

<a id="service-configuration"></a>

### Service configuration (custom runtime only)

Runtime variants that read their configuration from the model folder — the **Custom** variant, for example — show a **Service Configuration** section below the **Runtime** selector. The section is expanded by default and defines how the inference server process is started.

- **Execution**: How the command is run.
   * **Shell**: The command runs through a shell (`bash -c "..."`), so shell operators work. Recommended for most cases.
   * **Exec**: The command runs directly as arguments, with no shell involved. Use this only when the command has to run without a shell — for example, on an image that has no shell binary.
- **Shell**: The shell binary used to run the command (for example, `/bin/bash`). Shown only in **Shell** mode, where it is required. The binary must exist in the container image, or the service fails to start.
- **Command**: The command that launches the inference server, for example `python -m http.server 8000`. In **Shell** mode this is a multi-line box; in **Exec** mode the field is relabeled **Command (argv)** and becomes a single-line input. To pass a JSON string as a single argument, wrap the whole JSON in single quotes and keep the double quotes inside as they are — for example, `--override-generation-config '{"temperature": 0.7}'`.
- **Port**: The container port that the inference server listens on (2–65535).

:::tip[Shell operators only work in Shell mode]
In **Shell** mode the command is handed to the shell, so operators such as `;`, `|`, `&&`, `$VAR`, and redirection are interpreted just as they are in a terminal:

```bash
chmod +x /setup.sh; vllm serve /models
```

In **Exec** mode the same line is split into arguments and executed directly, so those operators are passed through as literal text. Separate arguments with spaces and quote any argument that contains spaces — for example, `--name "my model"`. When you need shell syntax, switch **Execution** back to **Shell** rather than wrapping the command in `/bin/bash -c "..."` yourself.
:::

<a id="health-check-and-pre-start-actions"></a>

### Health check and pre-start actions

The **Enable Health Check** and **Pre-Start Actions** fields follow the Service Configuration section and are shown for every runtime variant.

- **Enable Health Check**: When enabled, the system periodically sends HTTP requests to the inference server to verify it is responding correctly. When disabled (the default for new revisions), no health check is configured and unhealthy replicas are not automatically detected. Turn this on for production deployments. When **Enable Health Check** is checked, the following additional fields appear, all of them optional — a field left blank keeps its default value:
   * **Path**: The HTTP endpoint path called during service health checks (default: `/health`).
   * **Interval**: Seconds between consecutive health checks.
   * **Max Retries**: Maximum consecutive health check failures before the replica is marked `UNHEALTHY`.
   * **Max Wait Time**: Timeout in seconds for each individual health check request.
   * **Expected Status Code**: The HTTP response status code that indicates a healthy service.
   * **Startup Grace Period**: Grace period in seconds after container startup during which failed health checks are tolerated; the replica becomes active on the first successful check. Increase this for large models that take longer to load.
- **Pre-Start Actions**: Actions to execute before the model service starts. Click **Add Pre-Start Action** to add a row, then fill in **Action** (the action name, for example `wait_for_file`) and **Args (JSON)** (its arguments as a JSON object, for example `{}`). Both fields are required on every row, and the arguments must be valid JSON. For the list of supported actions, refer to [Description for Service Action Supported in Backend.AI Model Serving](deployment_files.md#prestart-actions).

The path to the model definition file itself lives in the **Advanced Settings** panel at the bottom of the form. For instructions on creating that file, refer to the [Creating a Model Definition File](deployment_files.md#model-definition-guide) section.

<a id="runtime-parameters"></a>

### Runtime parameters (vLLM / SGLang)

When you select the `vLLM` or `SGLang` runtime variant, a **Runtime Parameters** section appears in place of the Service Configuration section. This section lets you configure the serving framework without editing configuration files manually.

The section starts out empty, and parameters you do not add keep the runtime's default values. Add the parameters you need one at a time in the **Add parameter** input: type the flag or name followed by its value and press Enter, or paste several `--flag value` arguments at once. The **Resulting arguments** and **Resulting environment variables** blocks show what the added parameters pass to the runtime.

For `vLLM` and `SGLang`, a name the server does not define is added as a **Custom** argument and passed to the runtime as typed.

Values are read the way a terminal reads them, so quote a value that contains spaces or JSON — for example, `--default-chat-template-kwargs '{"thinking": true}'`.

- A **Custom** argument is passed in `VLLM_EXTRA_ARGS` / `SGLANG_EXTRA_ARGS` exactly as you typed it, quotes included, and the runtime splits it as a terminal would: `--lora-modules a=b c=d` passes two values.
- For a parameter the server defines, only one pair of surrounding quotes is removed before the value is sent.
- When a value has to be split like a terminal command line (several values, or escapes), it is added as a **Custom** argument instead of filling the defined parameter's row.

For `vLLM`, each parameter row and each option in the **Add parameter** list links to the vLLM documentation for that parameter. These links are not shown when an administrator turns on **Hide links to external sites** in the **Menu** group of [System Settings](admin_system_settings.md#system-settings), for example on an installation without internet access.

:::note[Required parameters]
Administrators can mark individual parameters as required. A required parameter is added to the section for you, and the revision cannot be created until you give it a value.
:::

**Enable Health Check**

The **Enable Health Check** and **Pre-Start Actions** fields sit below the Runtime Parameters section and work exactly as described in [Health check and pre-start actions](#health-check-and-pre-start-actions) — they are shown for `vLLM` and `SGLang` just as they are for the `Custom` variant.

![](images/service_launcher_runtime_params_vllm.webp)

![](images/service_launcher_runtime_params_sglang.webp)

<a id="revision-environments"></a>

### Environments

The **Environments** section is present for all runtime variants.

- **Environment / Version**: The container image used for the inference server. The list is not filtered by runtime variant, so choose an image that can run the runtime you selected.
- **Image Name (Manual)**: A free-text image reference, shown only when your administrator has enabled manual image names on the server. Typing here clears the **Environment / Version** selection, and vice versa — the two are alternative ways of choosing the same image.
- **Environment Variables**: Key/value pairs passed to the inference server container. You can add, edit, or remove entries freely. As you type a variable name, the field suggests common environment variable names — `HF_TOKEN`, `WANDB_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY`. A name already used by another row is left out of the list. Once a known name is set, the value field shows a matching hint, for example *"Your Hugging Face access token"* for `HF_TOKEN`. Each value is passed exactly as you type it. When the whole value is wrapped in quotation marks, the field warns *"The quotation marks are part of the value."* — remove them unless the program reading the variable expects them.

#### Entering an image name manually

When you type into **Image Name (Manual)** instead of picking from the dropdown, the reference you entered is looked up against the images registered on the server when you submit the form, and the revision is created from the image that matches.

- Enter a reference in the same form the registry uses, for example `cr.backend.ai/stable/python:3.10-ubuntu20.04`.
- You can append an `@` architecture suffix — for example `cr.backend.ai/stable/python:3.10-ubuntu20.04@aarch64` — to pin a specific architecture. Without the suffix, the manager's default architecture is used.

If no registered image matches what you typed, the revision is **not** created and an inline error appears on the field: *"The manually entered image could not be found. Enter a registered image reference, or pick one from the list."* The form scrolls to the field so you can correct it. Correct the reference, or clear the field and choose an image from **Environment / Version** instead.

   Because the lookup happens on submit, the error appears after you click the submit button rather than while you type.

### Cluster and resources

The **Cluster and Resources** section lets you specify the compute resources to allocate to each replica.

- **Resource Preset**: A pre-configured bundle of CPU, memory, and accelerator allocations. Available presets are filtered by the deployment's resource group. You can also configure resources manually (CPU, memory, GPU) without selecting a preset.

### Advanced settings

Expand the **Advanced Settings** collapse panel to point at the model definition file and to mount additional storage folders alongside the model storage folder.

- **Model Definition File Path**: The path to the model definition file within the model storage folder (default: `model-definition.yaml`). Shown only for runtime variants that read their configuration from the model folder, such as `Custom`. It is also hidden when your administrator does not allow custom model definition file paths; the server's default path is then used.
- **Additional Mounts**: Storage folders to mount into the inference server container. Pick a folder with the folder selector to add it as a mount row with its own source and container path fields, as in the session launcher's [Data & Storage](sessions_all.md#data-and-storage) step.
