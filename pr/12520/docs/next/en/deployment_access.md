---
navTitle: Call a Deployment
---

<a id="accessing-your-deployment"></a>

# Call a deployment

To use your model from an app or a script, you need its endpoint URL and, for a private deployment, an access token. Both are on the deployment's page: on the **Deployments** page, click the deployment's name.

On this page, only the owner of the deployment can create and delete tokens. To use a private deployment of another user, ask its owner for the endpoint URL and a token.

<a id="generating-tokens"></a>
<a id="creating-an-access-token"></a>

## Create an access token

If **Visibility** on the deployment's page is **Public**, no token is needed. Continue with [Send a request](#making-api-requests).

1. On the deployment's page, find the **Access Tokens** card and click **Create Access Token**.
2. In **Expiration**, select how long the token is valid. It starts at **7 Days**. With **Custom Expiration** you set the day and time.
3. Click **Create Access Token**.
4. In the **Token** dialog, copy the token. You can also copy it from the list later.

![=460px](images/token_generation_dialog.webp)

Anyone who has the token can use the deployment until the token expires or you delete it. Create one token for each app, so that you can delete one without stopping the others.

A token with **No Expiration** is listed with a date at the end of 2099.

**Create Access Token** is disabled until the deployment has an endpoint URL, and when the deployment is stopping or stopped.

<a id="making-api-requests"></a>

## Send a request

1. On the deployment's page, check that the banner **Deployment is ready** is there.
2. In the **Basic Information** card, copy **Endpoint URL**.
3. Send the token in the `Authorization` header. This example works for vLLM and SGLang and lists the names of the models:

   ```bash
   export API_TOKEN="<token>"
   export MODEL_SERVICE_ENDPOINT="<endpoint URL without a slash at the end>"
   curl -H "Authorization: Bearer $API_TOKEN" \
     "$MODEL_SERVICE_ENDPOINT/v1/models"
   ```

4. Ask the model something. Put a name from the answer in place of `<model name>`:

   ```bash
   curl -H "Authorization: Bearer $API_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"model": "<model name>", "messages": [{"role": "user", "content": "Hello"}]}' \
     "$MODEL_SERVICE_ENDPOINT/v1/chat/completions"
   ```

`BackendAI` in place of `Bearer` works too. For a public deployment, leave out the `Authorization` header.

Other programs use other paths after the endpoint URL. **Runtime** in the **Current Revision** tab names the program. Look up its paths in its documentation.

If the answer is `401`, the token was refused. Check that you copied all of it, and that it has not expired or been deleted. If it is `403`, the IP address you call from is not allowed. Ask your administrator.

If the address does not answer at all, check the network first. Your app or script must be able to reach the address, which may not be possible from outside a closed network.

<a id="llm-chat-test"></a>

## Try a language model in Chat

1. On the deployment's page, wait for the banner **Deployment is ready**.
2. Click **Test in Chat**. The **Chat** page opens with your model selected.

<a id="choosing-a-token-on-the-chat-page"></a>

For a private deployment, [create a token](#creating-an-access-token) first. Chat uses the newest valid one by itself. If Chat cannot reach the model with that token, choose another one in [the form that appears](chat.md#model-connection-settings).

<a id="deleting-an-access-token"></a>

## Delete an access token

:::danger
Apps that still send the token are refused as soon as it is deleted. You cannot undo this.
:::

1. In the **Access Tokens** card, click **Delete Access Token** next to the token.
2. Type `delete` and click **Delete**.
