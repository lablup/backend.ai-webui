---
navTitle: Chat
---

<a id="chat-page"></a>

# Chat

Talk to the language models you have deployed, and compare the answers of several models side by side.

![](images/chat_page.webp)

<a id="selecting-models"></a>

## Choose a model

You need a deployment first. [Deploy a model from the model store](model_store.md#model-store) or [create a deployment](deployment.md#create-deployment).

1. At the top left of the chat card, select a **Deployment**.
2. Next to it, select one of the deployment's models.
3. Type a message and press `Enter`.

To see the settings of the deployment, click **View Deployment Details** (the info icon) next to its name. If it belongs to another project, for example in an earlier chat, you are asked first whether to switch to that project.

<a id="deployments-listed-in-chat"></a>

### Which deployments are listed

The list shows your own deployments in the current project that can answer now. At least one replica must be **Running** under **Lifecycle** and **Active** under **Traffic Status**. A stopped deployment, or one whose **Desired Replicas** is 0, is not listed. To change the replicas or the traffic status, see [Deployments](deployment.md#model-serving).

While a new revision starts, the deployment stays in the list, and the replicas of the previous revision answer. A deployment you have already selected keeps its place in the chat card even if it can no longer answer.

Administrators have one more **Chat** page, which lists other people's deployments too. A project admin opens **Project Settings** > **Chat** for the deployments of the project. A superadmin opens **Chat** in the admin console for those of the domain.

<a id="connect-custom-endpoint"></a>

### Connect a custom deployment

You can also talk to an OpenAI-compatible service outside Backend.AI, or to another person's deployment if they give you its address and an access token. The service must accept requests from your browser (CORS).

1. Open the **Deployment** list and select **Connect a custom deployment…**.
2. Enter the **Base URL** of the service. It usually ends with `/v1`. To the address of a deployment, add `/v1`.
3. If the service needs an **API key**, enter it. For a deployment, this is the access token.
4. Click **Connect**.

![](images/chat_custom_endpoint_form.webp)

The key is never saved: after you reload the page, enter it again. To change the address or the key, click **Edit custom deployment**.

<a id="chat-attachments"></a>

## Attach files

To send images or text files, click **Attachments** in the message input, or drop the files on the chat card. You can attach several files, and you can send them without a message.

<a id="parameter-adjustment"></a>

## Adjust the parameters

1. In the chat card's header, click **Parameters**.
2. Turn on the switch. Without it, the model uses its own settings.
3. Set the values: **Max Tokens**, **Temperature**, **Top P**, **Top K**, **Frequency Penalty** and **Presence Penalty**.

![](images/parameter_settings.webp)

<a id="add-or-remove-comparison-chat-cards"></a>

## Compare models

To add another chat card, click **Add comparison chat** in the chat card's header. Each card has its own deployment, model and parameters.

![](images/add_cards.webp)

<a id="synchronize-input"></a>

### Ask several models at once

**Sync chat input** at the top right of each card is on at first. What you type or attach in one of these cards appears in the others, and when you send the message, all of them send it. To ask only one model, turn off **Sync chat input** on its card.

![=775px](images/synchronized_input.webp)

<a id="clear-chat-history"></a>

### Clear or remove a chat card

:::danger
**Clear Chat** and **Delete Chat** take effect at once, without a question, and cannot be undone.
:::

Click **More actions** (⋮) at the top right of the card, then:

- **Clear Chat** deletes the messages of this card, also from **History**, and keeps the card.
- **Delete Chat** removes the card with its messages. It is shown when two or more cards are open.

![=171px](images/delete_chatting_session.webp)

<a id="chat-history"></a>

## Return to an earlier chat

1. At the top right of the page, click **History**.
2. Click a chat to open it.

To start a new chat, click **New Chat** (`+`). After your first message, you can rename the chat with the pencil next to its title.

:::danger
A deleted chat cannot be restored, and you are not asked to confirm.
:::

To delete a chat, click **Delete Chat** next to it in **History**. This deletes all the cards of the chat.

Chats are kept only in this browser, so you do not see them on another computer. They stay in this browser after you log out. On a shared computer, delete them before you log out. When the space for them is full, the attachments of the oldest chats are removed first, then the oldest chats.

If you see **This browser cannot store the chat history. Recent changes to this chat will be gone after a reload.**, copy what you want to keep before you reload the page or close the tab.

<a id="model-connection-settings"></a>

## If the model does not answer

If the chat card cannot read the list of models, a form appears above the messages.

![](images/custom_model.webp)

1. Check the **Base Path**. It is added to the address of the deployment and must include the version, for example `v1` for an OpenAI-compatible API.
2. Check the **Token**, which gives you access to the deployment.
3. Click **Refresh Model Information**.

If the form stays, check that the page of the deployment shows **Deployment is ready**. The chat works only with models that have an OpenAI-compatible API.

If you see one of these messages, do what the table says:

| Message | What to do |
|---|---|
| **LLM models not found.** | Correct the base path or the token as above. |
| **The desired replica count for this deployment is 0, so it cannot respond.** | Set **Desired Replicas** of the deployment to 1 or more. |
| **Endpoint URL is not valid.** | Select a deployment. If one is selected, check that it is running and has an address. |
| **The endpoint rejected the request (401/403).** | The key is wrong or no longer valid. If you chat with an agent, correct its **API Key** on **AI Agents**. For a custom deployment, enter the key again. |
| Any other red banner | It shows the error message of the server. If the deployment is yours, look for the cause in the session logs of its replica. If not, tell its owner. Then send your message again. |

<a id="choose-a-token"></a>

### Choose a token

**Select Token** lists the access tokens of the deployment that have not expired. Each one shows its last six characters and its expiry date. If you select nothing, the newest one is used. Your choice is not saved: after you reload the page, the newest one is used again.

A token created with **No Expiration** shows the date `Dec 31, 2099`.

If the list is empty, click **Access Token Settings** (the gear icon) and [create a token](deployment_access.md#generating-tokens). When you come back, the new token is in the list.

![=379px](images/chat_token_select.webp)
