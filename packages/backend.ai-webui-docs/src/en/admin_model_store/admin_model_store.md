---
navTitle: Model Store Management
---

<a id="admin-model-store-management"></a>

# Admin Model Store management

Superadmins can manage model cards through the **Model Store Management** tab on the Admin Deployments page. New model cards are added to the Model Store project automatically.

![](../images/admin_model_card_list_v2.webp)

The list provides the following columns:

- **Name**: The unique identifier of the model card.
- **Title**: The human-readable display name.
- **Category**: The model category (e.g., LLM).
- **Task**: The inference task type (e.g., text-generation).
- **Access Level**: Shows a green `Public` tag when the model card is publicly accessible, or a default `Private` tag otherwise.
- **Project**: The project that owns the model card.
- **Created At**: The timestamp when the model card was created.

You can narrow the list using the property filter bar at the top, which supports filtering by the following properties:

- **Name**: Filter by the model card's name (string match).
- **Project**: Filter by the owning project. Instead of typing a project identifier, you can pick from a searchable dropdown of the Model Store projects.
- **Storage Host**: Filter by the storage host of the linked folder. Instead of typing a value, pick the host from a dropdown of the hosts registered on this cluster; the equals and not-equals operators are both available.

Edit and delete action icons are shown directly in the **Name** cell of each row.

To delete multiple model cards at once, select the rows you want to remove using the checkboxes and click the red trash-bin button next to the selection count. A confirmation dialog appears before the cards are deleted.

## Creating a model card

Click the `Create Model Card` button to open the creation modal. Fill in the following fields:

- **Name** (required): A unique identifier for the model card.
- **Title**: A human-readable display name.
- **Description**: A detailed description of the model.
- **Author**: The model creator or organization.
- **Model Version**: The version of the model.
- **Task**: The inference task type (e.g., text-generation).
- **Category**: The model category (e.g., LLM).
- **Framework**: The ML framework used (e.g., PyTorch, TensorFlow). This is a tag input — type a value and press **Enter** or type a **comma** to add each entry.
- **Label**: Tags for categorization and filtering. Like **Framework**, this is a tag input — press **Enter** or type a **comma** to add each tag.
- **License**: The license under which the model is distributed.
- **Architecture**: The model architecture (e.g., Transformer).
- **README**: A markdown README for the model.
- **Model Storage Folder** (required): The storage folder containing the model files.
- **Access Level**: Controls who can see the model card in the user-facing Model Store.

   * `Private`: Visible only to administrators of the owning project. Regular users cannot see private cards in their Model Store.
   * `Public`: Visible to all users who have access to the owning project.

![=520px](../images/model_card_create_modal.webp)

## Editing a model card

Click the edit icon next to the model card name to modify an existing model card. The edit modal opens with previously entered fields already filled in.

## Deleting model cards

You can delete an individual model card by clicking the delete icon next to its name and typing the confirmation text shown in the dialog, or perform bulk deletion by selecting multiple model cards with the row checkboxes and clicking the red trash-bin button next to the selection count.

![=520px](../images/model_card_delete_with_folder.webp)

The deletion confirmation dialog includes an **Also delete the associated model folder** option:

- When this option is checked, the storage folder (vfolder) linked to the model card is moved to the trash at the same time the model card is removed. A trash notification appears so superadmins can confirm that the linked folder was sent to the trash, and the folder can be restored (or permanently deleted) from **Data > Trash** if needed. Note that deleting the associated folder also removes every other model card that references the same folder.
- When this option is unchecked, only the model card record is removed; the linked storage folder remains untouched and can be reused for another model card.

The same behavior applies to **bulk deletion** (the label becomes **Also delete the associated model folders**): each selected model card's linked storage folder is moved to the trash when the option is checked, and a trash notification is shown for each folder that was moved.
