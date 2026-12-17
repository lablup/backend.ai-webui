/**
 * @generated SignedSource<<c8cb46b12419c4e8c65b30cac738f20c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type RestoreVFolderModalV2Fragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly " $fragmentType": "RestoreVFolderModalV2Fragment";
}>;
export type RestoreVFolderModalV2Fragment$key = ReadonlyArray<{
  readonly " $data"?: RestoreVFolderModalV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"RestoreVFolderModalV2Fragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "RestoreVFolderModalV2Fragment",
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

(node as any).hash = "221f9b2840ca04a8971b56aed2d9c162";

export default node;
