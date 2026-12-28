---
navTitle: AI Agents
---

<a id="ai-agents"></a>

# AI Agents

Chat with a model that follows instructions prepared for it, for example as a code reviewer or a translator. AI Agents is an experimental feature: it is off until you turn it on in **Settings & Logs**, and it may change or be removed.

An agent is a system prompt with a name. It only answers in the chat and cannot use tools or work in your sessions.

<a id="turn-on-ai-agents"></a>

## Turn on AI Agents

1. In the user menu at the top right, click **Preferences**. The [**Settings & Logs**](user_settings.md#user-settings) dialog opens.
2. Under **Experimental features**, turn on **AI Agents**.

**AI Agents** appears in the sidebar above **Chat**.

<a id="chat-with-an-agent"></a>

## Chat with an agent

1. In the sidebar, click **AI Agents**.
2. Click an agent. [Chat](chat.md#chat-page) opens with it.
3. Check the deployment and the model, and write your message.

In **Chat**, you can also change the agent at the top of the chat.

<a id="create-an-agent"></a>

## Create an agent

Your own agents and their API keys are saved only in this browser. In another browser, you do not see them.

1. On **AI Agents**, click **Add**.
2. Enter a **Name** and a **System Prompt**. The system prompt tells the model how to behave.
3. In **Connection Type**, select where the model runs. **External Deployment** is selected at first.
   - **Backend.AI Deployment**: enter the name and the ID of the deployment, or leave both empty and choose the deployment in the chat.
   - **External Deployment**: enter the **Endpoint URL** and, if it needs one, the **API Key**.
4. If the agent should use a certain model, enter its **Preferred Model ID**.
5. Click **Create**.

Your own agents are marked **Custom**. You can edit them, or delete them by typing their name.

<a id="copy-an-agent"></a>

### Start from an agent that comes with the WebUI

These agents cannot be changed, but you can change a copy.

1. Open the menu on the agent's card and click **Edit**.
2. Click **Save as Copy**.
3. Open the menu on the card of the copy, click **Edit**, and change what you want.
