/**
 * @generated SignedSource<<9e20f6310420fe7b309b54e7901934ce>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UsageBucketChartContent_UserFragment$data = ReadonlyArray<{
  readonly id: string;
  readonly projectId: string;
  readonly resourceGroupId: string;
  readonly userId: string;
  readonly " $fragmentType": "UsageBucketChartContent_UserFragment";
}>;
export type UsageBucketChartContent_UserFragment$key = ReadonlyArray<{
  readonly " $data"?: UsageBucketChartContent_UserFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UsageBucketChartContent_UserFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "UsageBucketChartContent_UserFragment",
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
      "name": "resourceGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "userId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "projectId",
      "storageKey": null
    }
  ],
  "type": "UserFairShare",
  "abstractKey": null
};

(node as any).hash = "0373727b2ace4f7391a8071ab11cf60b";

export default node;
