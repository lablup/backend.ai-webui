/**
 * @generated SignedSource<<9ce4a5c0580df7ae975d69520d975aa2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ProjectFolderPermissionPanel_storageVolumeFrgmt$data = {
  readonly storageGroupId: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DomainStoragePermissionTable_storageVolumeFrgmt" | "ProjectStoragePermissionTable_storageVolumeFrgmt">;
  readonly " $fragmentType": "ProjectFolderPermissionPanel_storageVolumeFrgmt";
};
export type ProjectFolderPermissionPanel_storageVolumeFrgmt$key = {
  readonly " $data"?: ProjectFolderPermissionPanel_storageVolumeFrgmt$data;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectFolderPermissionPanel_storageVolumeFrgmt">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ProjectFolderPermissionPanel_storageVolumeFrgmt",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageGroupId",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DomainStoragePermissionTable_storageVolumeFrgmt"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ProjectStoragePermissionTable_storageVolumeFrgmt"
    }
  ],
  "type": "StorageVolume",
  "abstractKey": null
};

(node as any).hash = "987164573d5fa79fa6eb516a27a4361e";

export default node;
