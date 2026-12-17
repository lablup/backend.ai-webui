/**
 * @generated SignedSource<<5a16abdc85ab4f7b48b40180257224d8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type useVirtualFolderNodePathV2Fragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly quotaScopeId: string;
  readonly " $fragmentType": "useVirtualFolderNodePathV2Fragment";
};
export type useVirtualFolderNodePathV2Fragment$key = {
  readonly " $data"?: useVirtualFolderNodePathV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"useVirtualFolderNodePathV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useVirtualFolderNodePathV2Fragment",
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
      "name": "quotaScopeId",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "e2d290af0e594a441e2ba3af43062899";

export default node;
