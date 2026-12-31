---
navTitle: Model Store Management
---

<a id="admin-model-store-management"></a>

# Model Store management

Superadmins publish models in the [Model Store](model_store.md#model-store) here, so that users can deploy them. In the admin console, open **Deployments** and select the **Model Store Management** tab.

Each model has two parts: a model card, which describes it, and a folder, which holds the model files. The cards and folders belong to the Model Store project. If your server has no such project, a message says so when you create a card. You cannot create this project in the WebUI, so ask whoever set up your server.

![](images/admin_model_card_list_v2.webp)

<a id="creating-a-model-card"></a>

## Create a model card

1. Click **Create Model Card**.
2. Enter a **Name**. It must be unique in the Model Store project.
3. In **Model Storage Folder**, select the folder with the model files, or click **+** to create one. The list holds only folders of the Model Store project. A new folder is empty, so [upload the model files](vfolder.md#explore-folder) on the **Data** page of the admin console. You cannot change the folder of a card later.
4. Describe the model in the [other fields](#model-card-fields).
5. If users should see the card, set **Access Level** to **Public**. A new card is **Private**, and the Model Store lists only public cards.
6. Click **Create**.

![=520px](images/model_card_create_modal.webp)

To change a card later, click the pencil icon next to its name.

<a id="model-card-fields"></a>

### Model card fields

All of these are optional.

| Field | What it holds | Example |
|---|---|---|
| **Title** | The name users see | |
| **Author** | Who made the model | |
| **Model Version** | The version of the model | `v2.1` |
| **Description** | A short summary | |
| **Task** | What the model does | `text-generation` |
| **Category** | The kind of model | `LLM` |
| **Architecture** | The architecture of the model | `Transformer` |
| **Framework**, **Label** | One or more entries. A space, a comma, or `Enter` ends an entry | `PyTorch` |
| **License** | The license of the model | `Apache-2.0` |
| **README.md** | A longer text in Markdown, shown with the card | |

<a id="deleting-model-cards"></a>

## Delete model cards

:::danger
A deleted model card cannot be restored. If you also delete the model folder, every other card that uses the folder is deleted too. The dialog does not name those cards, so keep the folder if you are not sure.
:::

1. For one card, click the trash icon next to its name. For several, select them with the checkboxes and click the trash button above the list.
2. Decide about the files. If you select **Also delete the associated model folder**, the folder moves to the trash. If not, it stays, and you can use it for another card. A folder that a running deployment or session mounts cannot be deleted, and then the card is not deleted either.
3. Type the text shown in the dialog, which for one card is its name, and click **Delete**.

![=520px](images/model_card_delete_with_folder.webp)

You can restore a folder from the trash on the **Data** page of the admin console.

If you delete several cards and some of them cannot be deleted, a list shows the reasons.
