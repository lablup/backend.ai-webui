/**
 * @generated SignedSource<<a7cd6e8dc94c6404b75ac695a1b9fbcb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UsageBucketModal_ProjectFragment$data = ReadonlyArray<{
  readonly id: string;
  readonly project: {
    readonly domain: {
      readonly name: string;
    } | null | undefined;
    readonly name: string;
  } | null | undefined;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"UsageBucketChartContent_ProjectFragment">;
  readonly " $fragmentType": "UsageBucketModal_ProjectFragment";
}>;
export type UsageBucketModal_ProjectFragment$key = ReadonlyArray<{
  readonly " $data"?: UsageBucketModal_ProjectFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UsageBucketModal_ProjectFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = [
  (v0/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "UsageBucketModal_ProjectFragment",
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
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": (v1/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "Domain",
          "kind": "LinkedField",
          "name": "domain",
          "plural": false,
          "selections": (v1/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "UsageBucketChartContent_ProjectFragment"
    }
  ],
  "type": "ProjectFairShare",
  "abstractKey": null
};
})();

(node as any).hash = "c119c91e7f8e898639be07bbe3e85b3f";

export default node;
