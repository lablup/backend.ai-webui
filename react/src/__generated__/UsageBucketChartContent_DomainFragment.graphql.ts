/**
 * @generated SignedSource<<3a689a753146714feca3f4a8e1714596>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UsageBucketChartContent_DomainFragment$data = ReadonlyArray<{
  readonly domainId: string;
  readonly id: string;
  readonly resourceGroupId: string;
  readonly " $fragmentType": "UsageBucketChartContent_DomainFragment";
}>;
export type UsageBucketChartContent_DomainFragment$key = ReadonlyArray<{
  readonly " $data"?: UsageBucketChartContent_DomainFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UsageBucketChartContent_DomainFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "UsageBucketChartContent_DomainFragment",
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
      "name": "domainId",
      "storageKey": null
    }
  ],
  "type": "DomainFairShare",
  "abstractKey": null
};

(node as any).hash = "8ca7344701d4104bade51ae1d6c4a04e";

export default node;
