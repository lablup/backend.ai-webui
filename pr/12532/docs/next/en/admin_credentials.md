---
navTitle: Credentials
---

# Credentials

Superadmins manage the keypairs of users here. In the admin console, open **Operations** > **Users** and select the **Credentials** tab.

A keypair is an access key and a secret key. The buttons on this page call it a credential. Users log in with an email address and a password, but the server checks each of their requests by keypair. Every new user gets one automatically.

A user can have several keypairs. The WebUI sends requests with the one marked as **Main Access Key**. To choose another one, [edit the user](admin_users.md#edit-a-user).

<a id="manage-users-keypairs"></a>

## View a keypair

1. Open the **Credentials** tab. The list shows active keypairs; click **Inactive** to see the others.
2. Click the info icon next to the user ID. **Keypair Detail** shows the access key, the resource policy, and the usage. The secret key is hidden.
3. To get the secret key, click the copy button next to it.

![](images/credential_list_tab.webp)

![=520px](images/keypair_detail_dialog.webp)

<a id="create-credential"></a>

## Create a credential

Use this when a user needs another keypair, for example a separate one for scripts, or when theirs was deleted. To use the resource policy of the new keypair in the WebUI too, [make it the **Main Access Key**](admin_users.md#edit-a-user) of the user afterwards.

1. Click **Create Credential**.
2. Select the **User**, a **Resource Policy**, and a **Rate Limit (for 15 min)**. All three are required.
3. Click **Create**.
4. Copy the new keys from [the details of the keypair](#manage-users-keypairs) and pass them to the user in a safe way.

![=500px](images/add_keypair_dialog.webp)

| Field | What it does | Values and limits |
|---|---|---|
| **User** | The account that gets the keypair | A user in your domain |
| **Resource Policy** | The [keypair resource policy](admin_resource_policies.md#keypair-resource-policy) that limits the sessions of this keypair | One policy. If you are not sure, take the one of the user's other keypair |
| **Rate Limit (for 15 min)** | How many requests the user can send in 15 minutes. The server refuses requests above this number. It counts the requests of all their keypairs together and applies the value of the **Main Access Key** | 0 to 50000. The keypair of a new user has 10000. With 0, every request is refused. A value of 100 or less shows a warning, because it can block operations such as login |

<a id="edit-a-credential"></a>

## Change the resource policy or rate limit

1. Click **Edit** (pencil icon) next to the user ID.
2. Change **Resource Policy** or **Rate Limit (for 15 min)**.
3. Click **Save**.

The limits on resources and on the number of sessions are checked when a session starts, so sessions that are already running go on.

![=500px](images/keypair_update_dialog.webp)

<a id="bulk-activate-deactivate-credentials"></a>

## Deactivate or reactivate credentials

A deactivated keypair cannot be used for requests until you activate it again. The **Main Access Key** of a user cannot be deactivated; [choose another one](admin_users.md#edit-a-user) first. If the user has only one keypair, [create another](#create-credential). To stop a user from logging in, [deactivate the user](admin_users.md#inactivate-user-account) instead.

Sessions started with a keypair keep running when you deactivate or delete it.

- For one credential, click **Deactivate** next to the user ID, then click **Deactivate** again to confirm. To reactivate one, open the **Inactive** list and click **Activate** next to the user ID.
- For several credentials, select them with the checkboxes, click the **Deactivate** or **Activate** button next to the number of selected items, and confirm.

![](images/credential_bulk_deactivate.webp)

If some of them fail, a message shows how many were changed and how many were not.

<a id="delete-a-credential"></a>

## Delete a credential

:::danger
A deleted keypair cannot be restored. Scripts and tools that use it stop working.
:::

You can delete only inactive keypairs, and never the **Main Access Key** of a user.

1. Open the **Inactive** list.
2. Click **Delete** (trash icon) next to the user ID.
3. Type the access key and click **Delete**.
