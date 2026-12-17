/**
 * @generated SignedSource<<d32b5d792262d7660b7bc7adc7611bea>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DomainStoragePermissionTable_storageVolumeFrgmt$data = {
  readonly storageGroupId: string | null | undefined;
  readonly " $fragmentType": "DomainStoragePermissionTable_storageVolumeFrgmt";
};
export type DomainStoragePermissionTable_storageVolumeFrgmt$key = {
  readonly " $data"?: DomainStoragePermissionTable_storageVolumeFrgmt$data;
  readonly " $fragmentSpreads": FragmentRefs<"DomainStoragePermissionTable_storageVolumeFrgmt">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DomainStoragePermissionTable_storageVolumeFrgmt",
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

(node as any).hash = "8a8c6e50a8911c4551d61b31b1754795";

export default node;
