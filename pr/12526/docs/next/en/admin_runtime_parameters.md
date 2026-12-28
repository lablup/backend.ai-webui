---
navTitle: Runtime Parameters
---

<a id="runtime-variant-presets"></a>

# Manage runtime parameters

The **Runtime Parameters** tab on the Admin Deployments page (`/admin/deployments`) defines the individual parameters that a runtime exposes. Each entry describes one parameter — the key it is passed to the container as, its value type, its default, and how it is rendered — and together they make up the parameters that users can add in the **Runtime Parameters** section when they add a deployment revision (see [Runtime parameters](deployment_settings.md#runtime-parameters) on the Deployments page).

![](images/runtime_variant_preset_list.webp)

Above the table sit a property filter (**Name**, **Runtime**), a refresh button, and the **Create Parameter** button. The **Runtime** value is chosen from a dropdown of the runtimes defined on this server instead of being typed as an ID, and the resulting filter tag shows the runtime's name. The following columns are shown by default:

- **Name**: The parameter's name. This column also carries the per-row edit and delete buttons.
- **Runtime Variant (ID)**: The runtime the parameter belongs to, shown as the runtime's name followed by its ID in parentheses. The ID has a copy button next to it.
- **Parameter Target**: How the value reaches the container — **Environment Variable** or **Command-line Argument**.
- **Value Type**: **String**, **Integer**, **Float**, **Boolean**, or **Flag**.
- **UI Type**: The control this parameter is rendered with in the deployment form — **Text Input**, **Number Input**, **Checkbox**, **Select**, or **Slider**. A control that this version of the WebUI does not recognize is shown as its stored value, and `-` means no control is configured. In the deployment form, a parameter whose configured control cannot render its value type falls back to a plain text input.
- **Key**: The environment variable name or command-line argument the value is passed as.
- **Default Value**: The value the runtime uses when the user leaves the parameter unchanged.
- **Required**: Whether the parameter must be supplied when a revision is built from this runtime.
- **Rank**: Display ordering among parameters of the same runtime. Lower values are shown first.
- **Created At**: When the parameter was created.

**Description**, **Category**, **Display Name**, and **Modified At** are hidden by default and can be shown with the column visibility gear button (⚙) at the right of the table header.

## Create or edit a runtime parameter

Click **Create Parameter** above the table to open the **Create Parameter** modal, or the edit button on a row to open **Edit Parameter** with the current values pre-filled. The runtime variant of an existing parameter cannot be changed.

![=720px](images/deployment_create_parameter_modal.webp)

The modal contains the following fields, in the order they appear:

- **Runtime Variant**: The runtime this parameter belongs to. Required.
- **Name**: A readable name for the parameter, for example `Tensor Parallel Size`. Required.
- **Description**: What the parameter controls and how it affects inference behavior. Shown as the field's tooltip in the deployment form.
- **Category**: The UI category used to group related parameters. In the deployment form, the category is shown as a tag next to the parameter in the **Runtime Parameters** search list. The field is free text; categories already in use are offered as suggestions.
- **Display Name**: The human-readable label shown in place of the parameter name in the deployment form.
- **Parameter Target**: **Environment Variable** or **Command-line Argument**. Required.
- **Value Type**: **String**, **Integer**, **Float**, **Boolean**, or **Flag**. Required. Choose the value type before the **UI Type** below: changing it clears the selected control, because a control picked for the previous type may no longer be able to render the new one.
- **UI Type**: The control used to render this parameter in the deployment form. Leave it empty to render the parameter as a plain text input. Only the controls that can render the selected **Value Type** can be chosen; the others are disabled. Choosing a type reveals its own settings:
   * **Text Input** (String, Integer, Float): **Input Placeholder** — the hint text shown while the field is empty.
   * **Number Input** (Integer, Float): **Minimum** and **Maximum**. A value outside the range is reported as a validation error on the deployment form.
   * **Checkbox** (Boolean, Flag): No additional settings.
   * **Select** (String): **Choices** — one **Value** / **Label** row per option. Click **Add Choice** to add a row and the trash button to remove one; at least one choice is required.
   * **Slider** (Integer, Float): **Minimum** and **Maximum** (both required, and the maximum must be greater than the minimum) and **Step**, the increment the slider moves by (defaults to `1`).
- **Key**: The environment variable name or command-line argument the value is passed as, for example `TENSOR_PARALLEL_SIZE`. Required.
- **Default Value**: The value the runtime uses when the user leaves the parameter unchanged. It is shown as the field's placeholder in the deployment form rather than pre-filled, so a required parameter still asks for an explicit value. A slider is the exception: it starts at the default value, or at its minimum when there is no default.
- **Requirement**: Select the **Required** checkbox to make users supply this parameter when they build a revision. A required parameter is already listed in the deployment form's **Runtime Parameters** section, marked with a red asterisk (*), and the form cannot be submitted until it has a value.
- **Rank** *(edit only)*: Display ordering among parameters of the same runtime. Lower values are shown first.

:::note
A parameter that was stored with a control and a value type that do not fit each other — for example one created through the API — opens with a warning that the saved value type cannot be rendered by the saved UI type, and the offending field is marked with **The selected UI type cannot render this value type.** Change either half to resolve it before saving.
:::

Click `Create` (or `Save` when editing) to store the parameter. A notification confirms that the runtime parameter has been created or updated, and the list refreshes.

## Delete a runtime parameter

Click the delete button on the parameter row. A typed-confirmation dialog appears asking you to type the parameter's name; the **Delete** button stays disabled until the typed value matches exactly.

:::danger
Deleting a runtime parameter is **irreversible**. The parameter disappears from the **Runtime Parameters** section of every deployment form that uses this runtime variant.
:::
