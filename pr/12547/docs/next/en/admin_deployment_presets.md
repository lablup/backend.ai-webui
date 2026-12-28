---
navTitle: Deployment Presets
---

<a id="deployment-presets"></a>

# Deployment presets

A **Deployment Preset** is a reusable, administrator-curated bundle of deployment settings — image, runtime, resource slots, cluster mode, environment variables, startup command, replica count, visibility, and other defaults — that end users can apply when they create a model deployment from a storage folder. Presets let administrators publish a small set of vetted, known-good deployment shapes (for example, *vLLM-GPU-Large* or *SGLang-CPU-Small*) so that end users can deploy a model without having to choose every advanced field from scratch.

![](images/deployment_preset_list.webp)

## What is a deployment preset?

A Deployment Preset captures the defaults of a model deployment so that:

- **Administrators** can offer end users a curated catalog of deployment shapes that match the organization's hardware and policy constraints.
- **End users** can pick a preset when deploying a model from the Data page (via the *Create New Deployment with Preset* flow) and skip filling in advanced fields manually.
- **Operators** can ensure that production deployments use consistent resource allocations, runtimes, and visibility defaults across the organization.

A deployment created from a preset uses the preset's values. To adjust them for one deployment, add a revision in **Advanced Mode** from the Deployments page, where the preset's values pre-fill the form (see [Using a preset when deploying a model](deployment.md#using-a-preset-when-deploying-a-model)).

Each preset stores the following deployment defaults:

- **Basic Info**: Name, description, and runtime variant.
- **Image**: The container image to deploy, shown in `<canonicalName>@<architecture>` format.
- **Runtime Parameters**: Serving-framework parameters for vLLM or SGLang runtimes (not shown for the Custom runtime). The parameters themselves are defined on the **Runtime Parameters** tab; see [Manage runtime parameters](admin_runtime_parameters.md#runtime-variant-presets).
- **Resources**: Resource slots (CPU, memory, GPU), shared memory (SHM), and resource options.
- **Cluster**: Cluster mode (Single Node or Multi Node) and cluster size.
- **Execution**: Startup command, environment variables, and bootstrap script.
- **Service Configuration**: Execution mode (Shell or Exec), shell, command, and port — stored for runtimes that read their configuration from the model folder, such as Custom.
- **Deployment Defaults**: Replica count, revision history limit, and the *Open to Public* visibility default.
- **Health Check**: Optional periodic health check, gated behind an *Enable Health Check* toggle.
- **Pre-Start Actions**: Actions to run before the model service starts.
- **Model Definition** (optional): The served model's name and path, plus optional metadata.

<a id="managing-deployment-presets"></a>

## Managing deployment presets

Only administrators can create, edit, or delete deployment presets. Administrators manage them from the **Deployment Presets** tab on the Admin Deployments page (`/admin/deployments`).

![](images/admin_deployment_preset_list.webp)

The list view shows each preset with its key fields. From this list, administrators can:

- Filter presets by name or runtime.
- Click a label in the **Labels** column to filter the list to presets that carry the same label.
- Create, edit, or delete a preset.

The following columns are visible by default: **Name** (with inline edit and delete actions), **Runtime**, **Rank** (display ordering among presets of the same runtime; lower values appear first, and the column is sortable), **Image** (displayed in `<canonicalName>@<architecture>` format and copyable), **Replica Count**, **Created At**, **Modified At**, and **Labels** (shown only when the server supports labels on deployment presets).

Additional columns are hidden by default and can be shown using the column-settings gear button (⚙) at the right of the table header: **Description**, **Startup Command**, **Cluster**, **Deployment Strategy**, **Open to Public** (shown as a Public/Private tag), and **Revision History Limit**. Your column choices are persisted per browser across sessions.

### Create a deployment preset

1. Click the **Create Preset** button at the top right of the preset list. This opens the preset form at `/admin/deployments/deployment-presets/new`.
2. Fill in the fields. The form is a three-step wizard — **Basic Info**, **Model & Execution**, and **Review** — with the step list on the right and **Previous** / **Next** navigation at the bottom. Use **Skip to Review** to jump straight to the last step.

   The **Basic Info** step contains the following cards:

   - **Basic Info**:
      * **Name** (required): A unique preset name (for example, `vLLM-GPU-Large`). The name cannot contain whitespace.
      * **Description**: A short summary of the preset's intended use.
      * **Runtime** (required): The runtime variant (for example, vLLM, SGLang, or Custom).
      * **Runtime Parameters** (appears only when a non-Custom runtime such as **vLLM** or **SGLang** is selected): The serving framework parameters for this preset. Search for a parameter by flag, name, or description to add it, then set its value in the row that appears. Parameters you do not add use the runtime's default values.
      * **Service Configuration** (appears when the selected runtime reads its configuration from the model folder, such as Custom): **Execution** (**Shell** or **Exec**), **Shell**, **Command** / **Command (argv)**, and **Port** — the same fields as the Add Revision modal, described in [Service configuration](deployment_settings.md#service-configuration) on the Deployments page. Leaving **Port** blank makes deployments created from this preset inherit the runtime variant's default port.
      * **Health Check**: An **Enable Health Check** toggle, which is **off** by default. When you turn it on, the health check fields appear: Path, Interval, Max Retries, Max Wait Time, Status Code, and Startup Grace Period. Each field is optional — a field left blank keeps its default value.
      * **Pre-Start Actions**: Actions to execute before the model service starts. Click **Add Pre-Start Action** to add a row, then fill in **Action** and **Args (JSON)**.
      * **Image** (required): The container image to use when deploying. Images are listed in `<canonicalName>@<architecture>` format (for example, `cr.backend.ai/stable/pytorch:2.1-cuda12.1@aarch64`), which helps distinguish images by CPU architecture on mixed-architecture clusters.
   - **Resources**: Resource slots (CPU, memory, GPU), shared memory, resource options (key/value pairs), cluster mode, and cluster size. New presets default to **Single Node**. Selecting **Multi Node** shows the warning *"If multi-node is not configured on the cluster, sessions created from this preset will fail to start."* — the warning does not block saving, so choose Multi Node only when your cluster is set up for it.
   - **Deployment**:
      * **Replica Count** (required): Default number of replicas created from this preset.
      * **Revision History Limit**: Number of past revisions kept for each deployment created from this preset.
      * **Open to Public**: A checkbox controlling whether the endpoint of deployments created from this preset is reachable without an access token by default.

   The **Model & Execution** step contains the following cards:

   - **Model & Execution**: **Startup Command**, bootstrap script, and environment variables. The Startup Command field shows a shell-syntax hint (`Shell syntax: /bin/bash -c "cmd1; cmd2"`) because the command is executed as `/bin/bash -c <command>`. This means you can use shell operators such as `;`, `|`, and `&&` directly in the field.
   - **Model Definition** (optional): A switch in the card header turns the model definition on. When it is on, fill in **Model Name** and **Model Path** — both required — and, optionally, expand the **Metadata** section for the served model's title, author, version, license, description, task, category, architecture, framework, and labels.

   ![=800px](images/deployment_preset_create_modal.webp)

   ![=768px](images/deployment_preset_service_configuration.webp)

3. On the **Review** step, check the summary and click **Create** to save. A success notification confirms the preset has been created.

:::note[Startup Command is not the Command]
**Startup Command** (Model & Execution card) prepares the environment before the model framework starts — installing packages, fetching assets, writing config files (for example, `pip install vllm`). **Command** (**Command (argv)** in Exec mode, in the Service Configuration fields) starts the model serving process itself (for example, `vllm serve /models --tp 2`). The placeholder text on each field shows an example of the right kind of command.
:::

:::tip
If a required field is missing or invalid, the **Create** button on the Review step stays disabled until the error is resolved. Required fields show inline validation messages as you type.
:::

<a id="preset-review-step"></a>

### The Review step

The last step shows a summary of what you entered, grouped into the same cards as the earlier steps, so you can check it before saving. If a value is missing or invalid, the card that contains it is marked with an error; click **Edit** on that card to go back and enter it again.

![=800px](images/deployment_preset_review_step.webp)

### Edit a deployment preset

1. From the preset list, click the edit button in the preset's **Name** cell.
2. The preset form opens at `/admin/deployments/deployment-presets/{presetId}/edit` with the preset's current values pre-filled. The steps and cards are identical to the create flow.
3. Adjust the fields as needed. On the **Review** step, confirm the summary — including the **Runtime** row — and click **Save** to store your changes.

![](images/deployment_preset_edit_wizard.webp)

Editing a preset only changes the defaults for **future** deployments. Existing deployments that were already created from this preset are not modified.

### Delete a deployment preset

1. From the preset list, click the delete button in the preset's **Name** cell.
2. A typed-confirmation dialog appears asking you to type the preset's name to confirm. The **Delete** button stays disabled until the typed value matches the preset name exactly.
3. Type the preset's name, then click **Delete** to confirm.

:::danger
Deleting a deployment preset is **irreversible**. The preset itself is removed, but deployments that were already created from it continue to run unaffected. Future deployments can no longer reference this preset.
:::
