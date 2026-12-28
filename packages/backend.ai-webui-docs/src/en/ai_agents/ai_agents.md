---
navTitle: AI Agents
---

<a id="ai-agents"></a>

# AI Agents

Chat with a model that follows instructions prepared for it, for example as a code reviewer or a translator. AI Agents is an experimental feature: it is off until you turn it on in **Settings & Logs**, and it may change or be removed.

An agent is a system prompt with a name. It only answers in the chat and cannot use tools or work in your sessions.

<a id="turn-on-ai-agents"></a>

## Turn on AI Agents

1. In the user menu at the top right, click **Preferences**. The [**Settings & Logs**](#user-settings) dialog opens.
2. Under **Experimental features**, turn on **AI Agents**.

**AI Agents** appears in the sidebar above **Chat**.

<a id="chat-with-an-agent"></a>

## Chat with an agent

1. In the sidebar, click **AI Agents**.
2. Click an agent. [Chat](#chat-page) opens with it.
3. Check the deployment and the model, and write your message. A deployment is a model that runs as a service. If there is none to choose, [deploy a model](#model-serving) first, or create an agent with an external deployment.

In **Chat**, you can also change the agent at the top of the chat. The conversation stays.

<a id="create-an-agent"></a>

## Create an agent

Your own agents and their API keys are saved only in this browser. In another browser, you do not see them. They stay in the browser after you log out, so do not enter an API key on a computer you share with others.

1. On **AI Agents**, click **Add**.
2. Enter a **Name** and a **System Prompt**. The system prompt tells the model how to behave.
3. In **Connection Type**, select where the model runs. **External Deployment** is selected at first.
   - **Backend.AI Deployment**: enter the name of the deployment and the **Deployment ID** from its page, or leave both empty and choose the deployment in the chat.
   - **External Deployment**: enter the **Endpoint URL** of a service that works like the OpenAI API, including the path, for example `https://api.example.com/v1`. If the service needs one, enter the **API Key** too.
4. If the agent should use a certain model, enter its **Preferred Model ID**. If the field is empty, the first model of the deployment is used.
5. Click **Create**.

Your own agents are marked **Custom**. You can edit them, or delete them by typing their name.

<a id="copy-an-agent"></a>

### Start from an agent that comes with the WebUI

These agents cannot be changed, but you can change a copy.

1. Open the menu on the agent's card and click **Edit**.
2. Change what you want.
3. Click **Save as Copy**. The copy has your changes, and the original stays as it is.
