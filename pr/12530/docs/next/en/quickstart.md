---
navTitle: Quickstart
---

# Quickstart

Run Python code on a Backend.AI server and keep the result. You need the address of your WebUI and an account. If you do not have them, ask your administrator.

You will make two things: a storage folder, which keeps your files, and a compute session, which runs your code. A session is temporary. When it ends, only the files in a folder are left.

<a id="quickstart-log-in"></a>

## 1. Log in

1. Open the address of your WebUI in a browser.
2. If you are asked for a **Login Endpoint**, enter the address of the Backend.AI server and click **Continue**. It can differ from the address of the WebUI. If you do not have it, ask your administrator.
3. Enter your email and your password, then click **Login**.

If the login form has a **Sign up** link, you can [create an account yourself](login.md#sign-up). If you are asked for a one-time password, see [how to log in with 2FA](login.md#otp-login).

<a id="quickstart-create-a-folder"></a>

## 2. Create a folder

1. In the sidebar, click **Data**.
2. Click **Create Folder**. **Create a new storage folder** opens.
3. If **Target Project** is shown, select **My Project**. Only you, the people you share it with and administrators can see a folder there.
4. In **Folder name**, enter `my-first-folder`.
5. Leave the other fields as they are and click **Create**. The folder appears in the list.

<a id="quickstart-start-a-session"></a>

## 3. Start a session

1. In the sidebar, click **Sessions**.
2. Click **Start Session**. **Start new session** opens at its first step, **Session Type**.
3. Leave **Interactive** selected and click **Next**.
4. In **Environments / Version**, select a Python environment that includes Jupyter Notebook. If you do not know which one does, ask your administrator.
5. Keep the resource group and the resource preset that are already selected, and click **Next**.
6. Under **Data & Storage**, open **Select Folder** and select `my-first-folder`. Click outside the list to close it. The row below shows where the session finds it: `/home/work/my-first-folder`.

   ![=640px](images/launch_session_data.webp)

7. Click **Skip to review**.
8. Check that `my-first-folder` is listed under **Data & Storage**, then click **Launch**. The list of sessions opens, and a notification shows the state of your session. If the dialog **No storage folder is mounted** opens instead, click **Cancel**, select the folder under **Data & Storage**, and click **Launch** again.
9. Wait until the notification says **RUNNING**. The first start can take longer, because the server may have to download the environment.

**PENDING** means that the session waits for free resources. If it stays that way, [terminate the session](#quickstart-clean-up) and [start it again with a smaller preset](sessions_all.md#environments-and-resource-allocation).

<a id="quickstart-open-an-app"></a>

## 4. Run code in Jupyter Notebook

1. In the notification, click **See App Dialog**, the first of the four buttons. If the notification is gone, click the name of your session in the list and click the same button at the top of **Session Info**.

   ![=480px](images/session_notification.webp)

2. Click the **Jupyter Notebook** icon. It opens in a new browser tab. If no tab opens, allow pop-ups for the WebUI in your browser and click again. If **Jupyter Notebook** is not there, the environment does not include it. Terminate the session and start one with another Python environment.
3. In Jupyter, open `my-first-folder`. What you save outside it is lost when the session ends.
4. Click **New** and select the notebook environment at the top of the menu. The notebook opens in another tab.
5. Enter the code below and press `Shift+Enter`. The result appears under the cell.

   ```python
   with open("hello.txt", "w") as f:
       f.write("Hello, Backend.AI!")
   print(open("hello.txt").read())
   ```

6. Save the notebook and close both Jupyter tabs. The session keeps running, but the server may end it if you [do not use it for a long time](session_idle_checks.md#idleness-checks).

<a id="quickstart-clean-up"></a>

## 5. Clean up

A running session holds its CPU, memory and GPU even when you do nothing. End it when you are done.

:::danger
Ending a session cannot be undone. Files outside your storage folders are deleted.
:::

1. In the sidebar, click **Sessions**, then click the name of your session. **Session Info** opens.
2. Click **Terminate Session**, the red power button.
3. In the dialog, click **Terminate**. Leave **Force Terminate** cleared.
4. Close **Session Info**. In the sidebar, click **Data**, then click `my-first-folder`. The notebook and `hello.txt` are still there.

Keep the folder for your next session. To remove it, [move it to the trash and delete it](vfolder.md#vfolders).

<a id="quickstart-next-steps"></a>

## Next steps

| When you want to … | Read |
|---|---|
| choose a GPU, or run a batch job that ends by itself | [Start a new session](sessions_all.md#create_session) |
| upload files from your computer | [Explore a folder](vfolder.md#explore-folder) |
| keep installed Python packages | [Install pip packages in a folder](mount_vfolder.md#using-pip-with-automountfolder) |
| work from your own editor or terminal | [Connect with SSH or SFTP](sftp_to_container.md#ssh-sftp-container) |
| keep programs running in the terminal | [Use tmux](session_apps.md#tmux_guide) |
| let other programs call a model | [Create a deployment](deployment.md#create-deployment) |
| learn the words used in this manual | [Key concepts](overview.md#key-concepts) |
