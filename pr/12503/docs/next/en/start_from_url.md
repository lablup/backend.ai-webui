---
navTitle: Start From URL
---

<a id="start-from-url"></a>

# Start From URL

You can bring a notebook, a repository or a model into Backend.AI from its web address, without downloading it to your computer first.

On the [dashboard](dashboard.md#dashboard), click **Start Now** on the **Start From URL** card, and choose the tab for your source.

If an import fails with **No such environment image.**, ask your administrator to set **Default import environment** in the [system settings](admin_system_settings.md#system-settings). You can run a notebook without that setting: use **Start with options** and select an environment.

<a id="import-notebook"></a>

## Run a notebook

The session downloads the notebook, not your browser. The address must be reachable from the session, so `localhost` and `127.0.0.1` do not work. Addresses with a port, a space (`%20`) or a `?` part are not accepted.

1. In **Import Notebook**, enter the address of the notebook in **Notebook URL**. It must end with `.ipynb`. The address of a notebook page on GitHub works too.
2. Click **Import & Run**. A session starts and downloads the notebook to `/home/work`. To choose the environment and resources yourself, or to mount a folder where you can keep the notebook, open the menu next to the button and click **Start with options**.
3. When the session runs, open **Jupyter Notebook** from the [app launcher](session_apps.md#use_session) of the session and click the notebook. The Jupyter button in the notification can open an error page instead.

The notebook is deleted when the session ends. To keep it, copy it to a mounted folder. If the session has none, download it to your computer in Jupyter.

![=800px](images/start_from_url_notebook.webp)

To share your notebook, enter its address and copy the badge code at the bottom of the tab into your README or web page. People with an account on this WebUI click the badge and then **Import & Run**.

<a id="import-github-repository"></a>

## Copy a GitHub repository

Only public repositories on github.com and gitlab.com work. GitLab projects in a subgroup are not accepted.

1. In **Import GitHub Repository**, enter the address of the repository in **GitHub URL**. For a branch other than the default one, use the address of that branch.
2. Select the **Storage Host**, the storage in which the new folder is created. If you are not sure, keep the one that is selected.
3. If **Folder Usage Mode** is shown, select **General**, or **Models** for a model you want to deploy.
4. Click **Get To Folder**.

A new folder is created in **My Project**, and a batch session copies the files into it. When the session has finished, open the folder to check that the files are there. You can then [mount it](sessions_all.md#data-and-storage). It has no Git history, and hidden files at the top level, such as `.gitignore`, are missing.

<a id="import-gitlab-repository"></a>

## Copy a GitLab repository

In **Import GitLab Repository**, follow the same steps as for GitHub, but enter a branch in **GitLab Branch Name**, not in the address. Always enter it if the default branch of the project is not `master` but, for example, `main`. Without the right name, the session still finishes but the folder stays empty.

<a id="import-hugging-face-model"></a>

## Download a Hugging Face model

This tab is an [experimental feature](user_settings.md#experimental-features). To see it, turn on **Import from Hugging Face** in the user settings. It also needs the deployment feature, which your administrator controls.

:::warning
Administrators can see the token you enter here. Use a read-only token.
:::

1. In **Import Hugging Face Model**, enter the address of the model or its ID, such as `openai/gpt-oss-20b`. A card shows the size of the model and when it was last updated.
2. To download a certain branch, tag or commit, enter it in **Revision**.
3. For a private or gated model, enter a **Hugging Face Token**. For a gated model, accept its license on Hugging Face too. For a private model you see **Model not found, or it is private.** instead of the card, even with a token. You can go on.
4. In **Model Folder**, select a folder, or create one with the button next to the field. The list shows the model folders of the current project that you can write to. The model must fit into the space left in the folder; the card shows its size.
5. Click **Download Model To Folder**.

![=800px](images/start_from_url_huggingface.webp)

A batch session downloads the model into a subfolder with its name, for example `gpt-oss-20b/`. Follow it on the [Sessions page](session_page.md#session-page): the model is ready when the session has finished without an error. Large models take long and use up the quota of the folder.
