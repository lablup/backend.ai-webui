/**
 * @generated SignedSource<<2bec66eeeeea351380037219967e73ce>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UsageBucketChartContent_ProjectFragment$data = ReadonlyArray<{
  readonly id: string;
  readonly project: {
    readonly domainId: string;
  } | null | undefined;
  readonly projectId: string;
  readonly resourceGroupId: string;
  readonly " $fragmentType": "UsageBucketChartContent_ProjectFragment";
}>;
export type UsageBucketChartContent_ProjectFragment$key = ReadonlyArray<{
  readonly " $data"?: UsageBucketChartContent_ProjectFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UsageBucketChartContent_ProjectFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "UsageBucketChartContent_ProjectFragment",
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
      "name": "projectId",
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "domainId",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ProjectFairShare",
  "abstractKey": null
};

(node as any).hash = "3e01035f9923d6432bc50ac0b517a64d";

export default node;
