---
navTitle: AI Agents
---

<a id="ai-agents"></a>

# AI Agents

AI Agents is an experimental feature that is off by default; you turn it on in your user settings. With it, you chat with a model that follows prepared instructions, for example as a code reviewer or a translator. The feature may change or be removed.

An agent is a system prompt with a name. It only answers in the chat and cannot use tools or work in your sessions.

<a id="turn-on-ai-agents"></a>

## Turn on AI Agents

1. Open [User Settings](user_settings.md#user-settings).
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

You can start from an agent that comes with the WebUI or from an empty form. To start from an existing one, open the menu on its card, click **Edit**, and then **Save as Copy**. After that, edit the copy.

1. On **AI Agents**, click **Add**.
2. Enter a **Name** and a **System Prompt**. The system prompt tells the model how to behave.
3. In **Connection Type**, select where the model runs:
   - **Backend.AI Deployment**: enter the name and the ID of the deployment, or leave both empty and choose the deployment in the chat.
   - **External Deployment**: enter the **Endpoint URL** and, if it needs one, the **API Key**.
4. If the agent should use a certain model, enter its **Preferred Model ID**.
5. Click **Create**.

:::warning
Your own agents and their API keys are saved only in this browser. In another browser, you do not see them.
:::

Agents that come with the WebUI cannot be changed. Your own are marked **Custom**; you can edit them, or delete them by typing their name.
