/**
 * @generated SignedSource<<9edbbfd95990f4874f31a408fa800376>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type StorageHostDetailDrawerContentFragment$data = {
  readonly name: string;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectFolderPermissionPanel_storageVolumeFrgmt" | "StorageHostResourcePanelFragment">;
  readonly " $fragmentType": "StorageHostDetailDrawerContentFragment";
};
export type StorageHostDetailDrawerContentFragment$key = {
  readonly " $data"?: StorageHostDetailDrawerContentFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"StorageHostDetailDrawerContentFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "StorageHostDetailDrawerContentFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "StorageHostResourcePanelFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ProjectFolderPermissionPanel_storageVolumeFrgmt"
    }
  ],
  "type": "StorageVolume",
  "abstractKey": null
};

(node as any).hash = "17ad77fbaa84c1a91090613b4d9fbe38";

export default node;
