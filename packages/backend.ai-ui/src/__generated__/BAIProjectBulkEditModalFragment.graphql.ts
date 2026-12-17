/**
 * @generated SignedSource<<ed8c89a542c89742cb7003dddd1003a4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIProjectBulkEditModalFragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly name: string;
  readonly " $fragmentType": "BAIProjectBulkEditModalFragment";
}>;
export type BAIProjectBulkEditModalFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIProjectBulkEditModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIProjectBulkEditModalFragment",
  "selections": [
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
  "type": "Project",
  "abstractKey": null
};

(node as any).hash = "fb19e3e9582bbaa622eb9be69968fecf";

export default node;
