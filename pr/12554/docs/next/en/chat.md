---
navTitle: Chat
---

<a id="chat-page"></a>

# Chat Page


Chat page enables users to conveniently compare and interact with different LLM models all in one location.
This allows users to experience the services offered by Backend.AI as well as a variety of large language models (LLMs).

![](images/chat_page.webp)

:::note
When you visit the Chat page for the first time, an introductory banner appears at the top of the page:
"Chat with your deployed models — Chat with the LLM model defined in your deployment through an OpenAI-compatible API."
You can dismiss this banner by clicking the close button, and it will not reappear after it has been dismissed.
:::

<a id="selecting-models"></a>

## Selecting models

Users can select the deployment and model from the top left corner of each chat card on the Chat page.
Clicking the **Deployment** field opens a dropdown listing the available deployments, along with the total number of deployments.
Once a deployment is selected, the model dropdown header updates to show "{deployment name}'s Models", listing the models associated with that deployment.

![=195px](images/chat_deployment_select.webp)

Next to the **Deployment** field, a button with an info icon (**View Deployment Details**) opens the selected deployment's detail page; the button is disabled while no deployment is selected.
If the selected deployment belongs to a project other than the currently active one, a confirmation dialog titled **Switch to another project?** appears before opening the detail page.

<a id="deployments-listed-in-chat"></a>

### Which deployments are listed

The **Deployment** dropdown offers your own deployments in the current project, and only the ones that can answer a message right now. A deployment is offered when at least one of its replicas is currently serving traffic: the replica's **Lifecycle Status** is *Running* and its **Traffic Status** is *Active*. Both conditions have to hold, because the two statuses are independent axes — a *Running* replica may have been taken out of rotation, and a replica marked *Active* may no longer be running. The replica status axes are described in the [Deployments](deployment.md#model-serving) chapter.

Because availability is judged per replica rather than per deployment, a deployment stays available while a new revision is rolling out. After you apply a new revision, its inference session may stay pending for a while — for example, while it waits for resources — but the previous revision's replica keeps serving during that time. The deployment therefore remains in the dropdown, and you can keep chatting with the replica that is still alive.

A deployment that is not serving anything is not offered: for example, one that has been stopped, or whose desired replica count is 0. A deployment that a chat card already has selected stays selected and keeps its name in the field even when it is no longer offered, so you can always see which deployment the card is pointing at and read the warnings described below.

Administrators also have **Chat** in the admin console menu, where the page works the same way but lists more deployments: a project admin's dropdown offers every serving deployment of the project, and a superadmin's every serving deployment in the domain.

<a id="connect-custom-endpoint"></a>

### Connecting a custom deployment

You can also chat with an OpenAI-compatible service that is not deployed on Backend.AI. Select **Connect a custom deployment…** in the **Deployment** dropdown, enter the service's **Base URL** and, if the service requires one, an **API key**, then click **Connect**. The chat card then lists the models that service offers, and **Edit custom deployment** reopens the form so you can change the address or the key. The API key is never saved, so enter it again after reloading the page. Changing the **Base URL** to another server clears the **API key** field, while changing only the path on the same server, such as adding `/v1`, keeps it.

![](images/chat_custom_endpoint_form.webp)

<a id="model-connection-settings"></a>

### Model connection settings

If fetching the model list from a deployment ends without any models, a configuration panel appears above the message area. Use it to correct the connection settings and fetch the list again.

![](images/custom_model.webp)

You cannot send messages while the model list is being fetched or after the fetch has failed. Adjust the settings in the panel and click **Refresh Model Information** to try again. The settings are disabled until the new fetch ends. A deployment that never answers eventually times out and is reported as a failed fetch, so you can correct the settings and retry instead of waiting indefinitely.

![](images/chat_model_loading.webp)

The panel can carry the following warnings:

- **LLM models not found** (warning): The model list could not be retrieved from the deployment's endpoint. Adjust the base path or token in the panel and click **Refresh Model Information** to retry.
- **Desired replica count is 0** (warning): The selected deployment has its desired replica count set to 0 and cannot respond. Set the desired replica count to 1 or more in the Deployment settings to enable it.

The following alerts may also appear in the chat card:

- **Endpoint URL is not valid** (error): The endpoint URL for the selected deployment could not be resolved. Verify that the deployment is properly configured and has a reachable URL.
- **Streaming error** (error): An error occurred while communicating with the model. The message describes the cause. Dismiss the alert and retry your message after resolving the issue.

Refer to the description below for the necessary inputs to configure custom model settings:

- **Base Path** (optional): The path suffix appended to the deployment's endpoint URL when sending requests.
  Make sure to include the version information.
  For instance, when utilizing the OpenAI API, enter `v1`.
- **Token** (optional): The authentication key used to access the model service. Choose one of the deployment's access tokens from the **Select Token** dropdown.
   * Each option is labeled with the last six characters of the token and its expiry date. A token that never expires is labeled **No Expiration** instead of a date.
   * Point at an option to see its full issue and expiry timestamps.
   * Expired tokens are not listed. The token you choose is not kept after a page reload. Until you choose one, or if the one you chose has expired or been deleted, the most recently created valid token is used automatically, so you do not need to click **Refresh Model Information** first. Selecting another deployment clears the token you chose.
   * The gear icon beside the field (**Access Token Settings**) opens the Access Tokens section of the deployment's detail page, where you can issue a new token. The list is read again when you return, so a token you just created is immediately selectable. For instructions, refer to the [Generating Tokens](deployment.md#generating-tokens) section.
   * A chat that uses an AI agent's own key has no **Token** field. If the key is rejected, a message appears; check the key in the agent's settings on the **AI Agents** page (experimental).

![=379px](images/chat_token_select.webp)

<a id="add-or-remove-comparison-chat-cards"></a>

## Add or remove comparison chat cards

To add new comparison chat cards, click the comparison icon button located in the top right corner.

![](images/add_cards.webp)

To remove a chat session, click on the `more` button located in the upper right corner of the chat card.
Then a dropdown menu will appear, and users can select `Delete Chat` to remove a chat session.
Please be cautious as this will delete all entered content.

![=171px](images/delete_chatting_session.webp)

<a id="clear-chat-history"></a>

## Clear chat history

Clicking the `more` button will reveal the `Clear Chat` option.
By selecting this, users will erase all chat history associated with the card,
although the card session itself will remain active.

![=171px](images/delete_chatting_session.webp)

<a id="synchronize-input"></a>

## Synchronize input

The `Sync chat input` button, located at the top right, enables the synchronization of input across chat cards where the option is enabled.
Enabling 'Sync chat input' means that pressing `Enter` or clicking the `Send` button on
any card will submit the input from the card users are currently working on.
This functionality is beneficial for comparing the outputs of various models using identical input data.

![=775px](images/synchronized_input.webp)

<a id="parameter-adjustment"></a>

## Parameter adjustment

Click the parameter button in the top-right corner to adjust the parameters for each model. Users can set various values such as Max Tokens, Temperature, Top P, and Top K.
Using the synchronize feature, users can apply different parameters to the same model and then compare the results.

![](images/parameter_settings.webp)

<a id="chat-history"></a>

## Chat history

To start new chat, click the `+` button located in the top right corner.

![](images/new_chat.webp)

To open a previous chat, click the history button in the top-right corner. Chat history is kept in this browser's local storage, separately for each account on each server. It is still there when you log back in with the same account, and other accounts do not see it in the WebUI. A [Use as this user](admin_menu.md#use-as-this-user) tab has its own history. Tokens and API keys are not stored with the history.

![](images/history_button.webp)

:::note
When the browser's storage is full, the WebUI makes room by deleting other accounts' chat history, starting with the least recently used. If there is still not enough room, the notice "This browser cannot store the chat history. Recent changes to this chat will be gone after a reload." appears once, and you can continue the chat.

Chat history saved by an earlier version of the WebUI is not carried over and is deleted when you log in.
:::
