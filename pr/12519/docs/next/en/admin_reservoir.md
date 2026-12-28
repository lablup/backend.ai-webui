---
navTitle: Reservoir
---

<a id="reservoir"></a>

# Reservoir

Bring models from Hugging Face into your Backend.AI installation and put them into model folders. Only superadmins can open this page. In the admin console, click **Reservoir** in the sidebar.

The menu appears after a superadmin turns on **Enable Reservoir** in [System Settings](admin_system_settings.md#system-settings-menu).

Reservoir keeps each model as an artifact with one or more versions. A model goes through three steps:

1. [Scan](#scan-a-model): Reservoir registers the model. No file is downloaded yet.
2. [Pull](#pull-a-model-version) or [import to a folder](#import-a-model-version-to-a-folder): the files are downloaded.
3. If you no longer need the files, [remove the version](#remove-a-model-version).

<a id="scan-a-model"></a>

## Scan a model from Hugging Face

1. On the **Reservoir** page, click **Import**. The button is there only if the default model registry of the server is a Hugging Face registry.
2. In **Model ID**, enter the ID as it appears on Hugging Face, for example `owner/model-name`.
3. If you need a certain version, enter it in **Version**.
4. Click **Scan**.

The page of the artifact opens. Its version has the status **SCANNED**.

<a id="pull-a-model-version"></a>

## Pull a version

Pulling downloads the files of a version to Reservoir. This is possible while the version is **SCANNED**.

1. On the **Reservoir** page, click the name of the model.
2. In **Available List**, click **Pull this version** in the row of the version. To pull several, select them and click **Pull Selected Versions**.
3. Check the version and the size, and click **Pull**.

A notification shows the progress. For the newest version, you can also click **Pull latest version** in the list of models.

To stop, click **Cancel** in the notice on the page of the artifact, and confirm. The files downloaded so far are deleted, and the next pull starts from the beginning.

<a id="import-a-model-version-to-a-folder"></a>

## Import a version to a folder

Importing downloads the files of a version to a model folder in a model store project. The version must be **SCANNED**, and the server needs a model store project.

:::warning
Files in the folder that have the same name are overwritten.
:::

1. On the page of the artifact, click **Import to Folder** in the row of the version.
2. In **Model Store Project**, select the project.
3. In **Folder mount for Model Store**, select a folder, or click the plus button to create one.
4. Click **Import**.

A notification shows the progress and has a link to the folder.

<a id="remove-a-model-version"></a>

## Remove a version

Removing a version deletes its downloaded files. The version stays in the list as **SCANNED**, so you can pull it again.

1. On the page of the artifact, click **Remove this version** in the row of the version. To remove several, select them and click **Remove Selected Versions**.
2. Check the versions and click **Remove**.

<a id="deactivate-a-model"></a>

## Deactivate or activate a model

To take a model out of the list without deleting it, click **Deactivate** in its row and confirm. To deactivate several, select them and click **Deactivate**. The model moves to the **Inactive** list, where **Activate** brings it back.

<a id="reservoir-version-status"></a>

## Status of a version

| Status | Meaning | What you can do |
|---|---|---|
| **SCANNED** | Registered, no files yet | Pull, import to a folder |
| **PULLING** | The files are being downloaded | Cancel the pull |
| **VERIFYING** | The files are downloaded and being checked. What is checked depends on the storage configuration. | Wait |
| **NEEDS_APPROVAL** | The files are downloaded, and the server is set up to ask for an approval | Remove. The approval itself is not part of the WebUI. |
| **AVAILABLE** | The files are ready | Remove |
| **REJECTED** | The approval was refused | Remove, then pull again |
| **FAILED** | The download or the check failed | Remove, then pull again |
