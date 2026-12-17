/**
 * @generated SignedSource<<cfaa22c53b8dd9f5c3ffc2d2d4e9a5c2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeleteVFolderModalV2Fragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly permissions: ReadonlyArray<PermissionBit>;
  readonly " $fragmentType": "DeleteVFolderModalV2Fragment";
}>;
export type DeleteVFolderModalV2Fragment$key = ReadonlyArray<{
  readonly " $data"?: DeleteVFolderModalV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeleteVFolderModalV2Fragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "DeleteVFolderModalV2Fragment",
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "permissions",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "3e67d83d68de391b44bda33c2e421254";

export default node;
