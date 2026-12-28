---
navTitle: Call a Deployment
---

# Call a Deployment

<a id="generating-tokens"></a>

## Generating tokens

Once the deployment is **Ready**, you can click on its name in the Deployments list to open the Deployment Detail Page. The **Endpoint URL** is shown in the **Basic Information** card. If **Open to Public** is enabled, end users can access the deployment without a token. If it is disabled, create and share a token as described below.

Access tokens are managed in the **Access Tokens** card at the bottom of the Deployment Detail Page. Hover the ⓘ icon next to the card title for a summary: *"Manage access tokens for authenticating API requests to this deployment's endpoint."*

![](../images/generate_token.webp)

### Creating an access token

1. Click the `Create Access Token` button in the card header. You can also click **Add Access Token** in the **Private deployment** banner at the top of the page — it opens the same dialog.
2. Choose an **Expiration** for the token:
   * `7 Days`, `30 Days`, or `90 Days`: The token expires that many days from now. `7 Days` is the default.
   * **Custom Expiration**: Reveals a date-and-time picker so you can set the exact expiry. The chosen moment must be in the future.
   * **No Expiration**: Sets the expiration to a far-future date (`December 31, 2099`), so the token effectively never expires. This date — not a literal *No Expiration* label — is what appears afterward in the token dialog, the access token list, and the Chat token selector.
3. Click `Create Access Token` to issue it.

![=460px](../images/token_generation_dialog.webp)

   The `Create Access Token` button is disabled until the manager has issued a network endpoint for the deployment; while it is disabled, its tooltip reads *"The network endpoint has not been issued yet."* It is also disabled for a deployment you do not own (*"Only the deployment owner can manage access tokens."*) and for a deployment that is stopping or no longer active (*"The deployment is stopping or no longer active."*). Those last two conditions disable deleting a token as well.

After the token is issued, a **Token** dialog shows the token value once, together with a copy button and the expiration date you chose. Copy the token from this dialog, or from the table afterwards.

### Access token list

The card lists every access token issued for this deployment, newest first by default:

- **Token**: The token value, shown truncated with a copy button. A delete icon in the same cell removes the token.
- **Created At**: When the token was issued.
- **Expiration**: When the token expires. Tokens created with **No Expiration** show `December 31, 2099`.

![](../images/generated_token_copy.webp)

Send the token in the `Authorization` request header:

| Key           | Value                   |
|---------------|-------------------------|
| Content-Type  | application/json        |
| Authorization | BackendAI `<token>`     |

### Deleting an access token

Click the delete icon in a token's row. The **Delete Access Token** dialog asks you to type `delete` to confirm; the OK button stays disabled until the typed text matches.

:::danger
Deleting an access token is **irreversible** and takes effect immediately. Any client still sending that token will start receiving authentication failures.
:::

## Accessing your deployment

### Making API requests

To allow end users to call your deployment, share the deployment URL with them. If the **Open to Public** option is enabled, you can share the **Endpoint URL** from the Deployment Detail Page directly. If the deployment is private, share the URL along with an access token.

Here is a simple command using `curl` to verify that the deployment is responding:

```bash
export API_TOKEN="<token>"
export MODEL_SERVICE_ENDPOINT="<model-service-endpoint>"
curl -H "Content-Type: application/json" -X GET \
  -H "Authorization: BackendAI $API_TOKEN" \
  "$MODEL_SERVICE_ENDPOINT"
```

:::warning
By default, end users must be on a network that can reach the deployment URL. If the deployment was created in a closed network, only end users with access to that network can reach the service.
:::

### LLM chat test

If you have created a Large Language Model (LLM) service, you can test the LLM in real-time.
When the deployment is ready, a `Test in Chat` button appears in the **Deployment is ready** banner at the top of the Deployment Detail Page. Click it to start the test.

![](../images/LLM_chat_test.webp)

You will be redirected to the Chat page, where the model you created is automatically selected.
Using the chat interface provided on the Chat page, you can test the LLM model.
For more information about the chat feature, please refer to the [Chat page](#chat-page).

![](../images/LLM_chat.webp)

#### Choosing a token on the Chat page

When the Chat page is talking to a Backend.AI deployment, the token field is a selector listing that deployment's access tokens rather than a plain text box:

- Every option shows the **last six characters** of the token as a code chip, plus its expiry date (for example `~ Aug 26, 2026`, or `~ Dec 31, 2099` for tokens created with **No Expiration**). All tokens begin with the same JWT header, so the tail is the part that actually tells them apart. Hover an option to see the full issued → expiry timestamps.
- **Expired tokens are hidden.** Only tokens that are still valid appear in the list.
- When the field is empty, the **most recently created valid token** is selected for you. If you clear the selection deliberately, it is not re-applied.
- The gear icon next to the field (**Access Token Settings**) opens the deployment's Access Tokens section, so you can issue a new token without losing your place. The list reloads when you come back, so a token you just created is immediately selectable.

If the deployment has no valid token, the selector is empty; create one first as described in [Access Tokens](#generating-tokens).

![](../images/chat_deployment_token_select.webp)

If the Chat page cannot get the model list from the deployment, it shows a panel where you can set the **Base Path** and **Token** yourself. See [Model connection settings](#model-connection-settings) for these fields.

![](../images/LLM_chat_custom_model.webp)
