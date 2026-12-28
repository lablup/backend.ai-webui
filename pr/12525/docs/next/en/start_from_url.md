---
navTitle: Start From URL
---

<a id="start-from-url"></a>

# Start From URL

You can bring a notebook, a repository or a model into Backend.AI from its web address, without downloading it to your computer first.

On the [dashboard](dashboard.md#dashboard), click **Start Now** on the **Start From URL** card, and choose the tab for your source.

<a id="import-notebook"></a>

## Run a notebook

1. In **Import Notebook**, enter the address of the notebook in **Notebook URL**. It must end with `.ipynb`.
2. Click **Import & Run**. A session starts and downloads the notebook. To choose the environment and resources yourself, open the menu next to the button and click **Start with options**.
3. When the session runs, click **Launch Jupyter Notebook** in the notification.

![=800px](images/start_from_url_notebook.webp)

The session downloads the notebook, not your browser. The address must be reachable from the session, so `localhost` and `127.0.0.1` do not work.

To let others run your notebook with one click, copy the badge code at the bottom of the tab into your README or web page.

<a id="import-github-repository"></a>

## Copy a GitHub repository

1. In **Import GitHub Repository**, enter the address of the repository in **GitHub URL**. For a branch other than the default one, use the address of that branch.
2. Select the **Storage Host** that stores the files.
3. If **Folder Usage Mode** is shown, select **General**, or **Models** for a model you want to deploy.
4. Click **Get To Folder**.

A new folder is created and a batch session copies the files into it. When the session has finished, you can [mount the folder](sessions_all.md#data-and-storage). It holds the files only, without the Git history.

<a id="import-gitlab-repository"></a>

## Copy a GitLab repository

Follow the steps for GitHub in **Import GitLab Repository**.

If the default branch of the project is not `master`, enter its name in **GitLab Branch Name**. Many newer projects use `main`, and the import fails without it.

<a id="import-hugging-face-model"></a>

## Download a Hugging Face model

This tab is an [experimental feature](user_settings.md#experimental-features). Turn on **Import from Hugging Face** in the user settings to see it. It also needs the deployment feature, which your administrator controls.

:::warning
Administrators can see the token you enter here. Use a read-only token.
:::

1. In **Import Hugging Face Model**, enter the address of the model or its ID, such as `openai/gpt-oss-20b`. A card shows the size of the model and when it was last updated.
2. To download a certain branch, tag or commit, enter it in **Revision**.
3. For a private or gated model, enter a **Hugging Face Token**. For a gated model, accept its license on Hugging Face too.
4. In **Model Folder**, select a folder, or create one with the button next to the field. The list shows the model folders of the current project that you can write to.
5. Click **Download Model To Folder**.

![=800px](images/start_from_url_huggingface.webp)

A batch session downloads the model into a subfolder with its name, for example `gpt-oss-20b/`. Follow it on the [Sessions page](session_page.md#session-page): the model is ready when the session has finished without an error. Large models take long and use up the quota of the folder.
