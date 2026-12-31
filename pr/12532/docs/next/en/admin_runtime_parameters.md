---
navTitle: Runtime Parameters
---

<a id="runtime-variant-presets"></a>

# Runtime parameters

Superadmins decide here which parameters of a runtime users can find and set in a deployment. In the admin console, open **Deployments** and select the **Runtime Parameters** tab.

A runtime is the program that serves a model, such as vLLM. This list holds the parameters of every runtime. Users see the parameters of their runtime under [Runtime Parameters](deployment_settings.md#runtime-parameters) when they add a revision.

![](images/runtime_variant_preset_list.webp)

<a id="create-a-runtime-parameter"></a>

## Create a runtime parameter

1. Click **Create Parameter**.
2. Fill in the [fields](#runtime-parameter-fields). Choose **Value Type** before **UI Type**: changing the value type clears the UI type.
3. Click **Create**.

![=720px](images/deployment_create_parameter_modal.webp)

To change a parameter later, click the pencil icon next to its name. You cannot move it to another runtime.

A new **Key**, **Parameter Target**, or **Value Type** also affects deployments that already use the parameter: replicas that start afterwards receive the value in the new way.

<a id="runtime-parameter-fields"></a>

### Runtime parameter fields

| Field | What it does |
|---|---|
| **Runtime Variant** | Required. The runtime the parameter belongs to |
| **Name** | Required. A readable name for administrators |
| **Description** | Shown under the parameter in the deployment form |
| **Category** | A word shown next to the parameter in the search list. To use a category that other parameters already have, type it exactly the same way |
| **Display Name** | Shown in place of the name in the details of a revision |
| **Parameter Target** | Required. How the value reaches the runtime: **Environment Variable** or **Command-line Argument** |
| **Value Type** | Required. **String**, **Integer**, **Float**, **Boolean**, or **Flag**. A Boolean passes `true` or `false`. A Flag passes only its key, and only when it is on; it works only with **Command-line Argument** |
| **UI Type** | The [control](#runtime-parameter-ui-types) in the deployment form. Without one, users get a text field |
| **Key** | Required. The name of the variable or argument, for example the variable `HF_TOKEN` or the argument `--max-model-len`. Include the `--` of an argument. The deployment form shows it as the title of the parameter |
| **Default Value** | Tells users which value the runtime uses if they set none. The form shows it as grey text, or as the starting value of a **Slider**. It is not passed to the runtime, not even from a slider left at this value, so enter the real default of the runtime |
| **Required** | Every new deployment form for this runtime already contains the parameter, and users must enter a value, even if there is a **Default Value**. Only a slider starts with a value |
| **Rank** | Only when you edit. Parameters with a lower number come first |

<a id="runtime-parameter-ui-types"></a>

### UI types

You can choose only the types that fit the value type.

| UI type | For | Settings |
|---|---|---|
| **Text Input** | String, Integer, Float | **Input Placeholder**: grey text shown if there is no default value |
| **Number Input** | Integer, Float | **Minimum** and **Maximum**. A value outside them causes a warning, but users can still send it |
| **Checkbox** | Boolean, Flag | None |
| **Select** | String | **Choices**: at least one, each with a value and a label |
| **Slider** | Integer, Float | **Minimum** and **Maximum**, both required, and **Step**, 1 if empty. The slider starts at the default value, or at **Minimum** if there is none |

If an older parameter has a UI type that does not fit its value type, a warning appears when you open it. Change one of the two before you save.

<a id="delete-a-runtime-parameter"></a>

## Delete a runtime parameter

:::danger
A deleted parameter cannot be restored. Users no longer find it in the deployment form. In deployments that already use it, replicas that start afterwards no longer receive the value.
:::

1. Click the trash icon next to the name of the parameter.
2. Type the name and click **Delete**.
