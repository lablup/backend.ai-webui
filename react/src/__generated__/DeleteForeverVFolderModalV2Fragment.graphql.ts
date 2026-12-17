/**
 * @generated SignedSource<<2663f9facdffae8a10dccfc2ba6577b2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeleteForeverVFolderModalV2Fragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly " $fragmentType": "DeleteForeverVFolderModalV2Fragment";
}>;
export type DeleteForeverVFolderModalV2Fragment$key = ReadonlyArray<{
  readonly " $data"?: DeleteForeverVFolderModalV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeleteForeverVFolderModalV2Fragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "DeleteForeverVFolderModalV2Fragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "85c6367e623149d90c8bfac4bf508859";

export default node;
