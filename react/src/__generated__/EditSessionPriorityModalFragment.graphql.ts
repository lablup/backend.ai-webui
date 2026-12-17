/**
 * @generated SignedSource<<cffde4a07cbe0aaa037d9f95b76353e1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type EditSessionPriorityModalFragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly priority: number;
  readonly tier: number;
  readonly " $fragmentType": "EditSessionPriorityModalFragment";
} | null | undefined>;
export type EditSessionPriorityModalFragment$key = ReadonlyArray<{
  readonly " $data"?: EditSessionPriorityModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"EditSessionPriorityModalFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "EditSessionPriorityModalFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "NONE"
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
      "name": "tier",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "priority",
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "42d419e8fa7617ca4f33e2e0f53ccc41";

export default node;
