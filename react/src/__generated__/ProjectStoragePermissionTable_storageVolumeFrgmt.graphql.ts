/**
 * @generated SignedSource<<3cacea3c4407e1c0c786c4b3c853e523>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ProjectStoragePermissionTable_storageVolumeFrgmt$data = {
  readonly storageGroupId: string | null | undefined;
  readonly " $fragmentType": "ProjectStoragePermissionTable_storageVolumeFrgmt";
};
export type ProjectStoragePermissionTable_storageVolumeFrgmt$key = {
  readonly " $data"?: ProjectStoragePermissionTable_storageVolumeFrgmt$data;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectStoragePermissionTable_storageVolumeFrgmt">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ProjectStoragePermissionTable_storageVolumeFrgmt",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageGroupId",
      "storageKey": null
    }
  ],
  "type": "StorageVolume",
  "abstractKey": null
};

(node as any).hash = "8dd9224e7786a4c7d3fb7f068ad1be61";

export default node;
