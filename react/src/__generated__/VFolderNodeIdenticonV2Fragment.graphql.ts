/**
 * @generated SignedSource<<3808d21f299d7755814016e0d3ad7853>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderNodeIdenticonV2Fragment$data = {
  readonly entityId: string;
  readonly " $fragmentType": "VFolderNodeIdenticonV2Fragment";
};
export type VFolderNodeIdenticonV2Fragment$key = {
  readonly " $data"?: VFolderNodeIdenticonV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeIdenticonV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "VFolderNodeIdenticonV2Fragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "7b1a96e5600f3dd0ff86231c9f52fa8c";

export default node;
