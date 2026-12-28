---
navTitle: Credentials
---

# Credentials

<a id="manage-users-keypairs"></a>

## Manage user's keypairs

Each user account usually have one or more keypairs. A keypair is used for API
authentication to the Backend.AI server, after user logs in. Login requires
authentication via user email and password, but every request the user sends to
the server is authenticated based on the keypair.

A user can have multiple keypairs, but to reduce the user's burden of managing
keypairs, we are currently using only one of the user's keypairs to send requests.
Also, when you create a new user, a keypair is automatically created, so you do
not need to create and assign a keypair manually in most cases.

Keypairs can be listed on the Credentials tab of in the Users page. Active
keypairs are shown immediately, and to see the inactive keypairs, click
**Inactive** above the table.

![](../images/credential_list_tab.webp)

Like in Users tab, you can use the inline buttons in the keypair's row to view or
edit keypair details. Click the info icon button to see specific details of the keypair.
If necessary, you can copy the secret key by clicking the copy button.

![=520px](../images/keypair_detail_dialog.webp)

You can change the resource policy and rate limit of the keypair by clicking the **Edit** (pencil) button
in the keypair's row. The dialog is titled **Edit Keypair Resource Policy**; click **Save** to apply your
changes. Please keep in mind that if the **Rate Limit** value is small, API operations such as login may
be blocked.

![=500px](../images/keypair_update_dialog.webp)

You can also deactivate or reactivate the keypair by clicking the `Deactivate` button or `Activate` button in the keypair's row.
On the Inactive tab, you can also permanently delete a keypair: click the `Delete` button in the keypair's row and type the access key to confirm.
However, you cannot permanently delete a keypair if it is currently being used as a user's main access key.

![](../images/keypair_delete_button.webp)

![=520px](../images/keypair_delete_confirmation.webp)
<!-- TODO: Re-capture keypair_delete_confirmation.webp — shows the old UI. -->

<a id="bulk-activate-deactivate-credentials"></a>

### Activate or deactivate several credentials at once

Instead of working through the rows one by one, you can change the status of many keypairs in a single
step:

1. Select the keypairs with the row checkboxes.
2. A selection count appears in the toolbar, followed by a status button — **Deactivate** on the Active
   tab, **Activate** on the Inactive tab.
3. Click the button. A confirmation dialog states how many credentials are affected and what the change
   means for their owners.
4. Confirm to apply the change.

![](../images/credential_bulk_deactivate.webp)

If only part of the batch succeeds, the result message reports the number of credentials that were
changed and the number that failed. The selection is cleared whenever you switch tabs, change the
filter, sort the table, or move to another page.

<a id="create-credential"></a>

### Create a credential

If you accidentally deleted a keypair, you can create a new one for the user by clicking the
**Create Credential** button at the upper right corner.

![=500px](../images/add_keypair_dialog.webp)

The dialog contains the following fields:

- **User**: A searchable select listing the existing user accounts. Start typing to narrow the list, then
  pick the account the new keypair belongs to. Because the account is chosen from the list, it is no
  longer possible to submit an address that does not belong to a real user.
- **Resource Policy**: The keypair resource policy to apply to the new keypair.
- **Rate Limit (for 15 min)**: The maximum number of requests that can be sent to the Backend.AI server
  in 15 minutes. For example, if set to 1000 and the keypair sends more than 1000 API requests in 15
  minutes, the server throws an error and does not accept the request. It is recommended to use the
  default value and increase it when the API request frequency goes up high according to the user's
  pattern.

   The maximum accepted value is 50000. Entering a larger number shows the validation message
   `Rate Limit should be greater than zero and below 50000.` and blocks the submission, so the value you
   typed is never silently reduced. A value of 100 or less is accepted but shows a warning, because a
   small rate limit can block operations such as login.
