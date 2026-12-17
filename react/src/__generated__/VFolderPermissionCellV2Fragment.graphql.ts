/**
 * @generated SignedSource<<ec544d88af67374514cb9ff861aaf9f7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type VFolderPermissionCellV2Fragment$data = {
  readonly mountPermission: VFolderMountPermission;
  readonly " $fragmentType": "VFolderPermissionCellV2Fragment";
};
export type VFolderPermissionCellV2Fragment$key = {
  readonly " $data"?: VFolderPermissionCellV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderPermissionCellV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "VFolderPermissionCellV2Fragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "mountPermission",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "933ea956dcdbc06b5085384ff821fa50";

export default node;
