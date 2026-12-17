/**
 * @generated SignedSource<<0620a2bc3f870597d0aaee98b3fe3399>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelStoreListPageV2_ModelCardFragment$data = {
  readonly author: string | null | undefined;
  readonly availablePresets: {
    readonly totalCount: number;
  };
  readonly createdAt: string;
  readonly name: string;
  readonly task: string | null | undefined;
  readonly title: string | null | undefined;
  readonly updatedAt: string;
  readonly " $fragmentType": "ModelStoreListPageV2_ModelCardFragment";
};
export type ModelStoreListPageV2_ModelCardFragment$key = {
  readonly " $data"?: ModelStoreListPageV2_ModelCardFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelStoreListPageV2_ModelCardFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ModelStoreListPageV2_ModelCardFragment",
  "selections": [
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
      "name": "title",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "task",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "author",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 1
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "rank": "ASC"
            }
          ]
        }
      ],
      "concreteType": "DeploymentRevisionPresetPage",
      "kind": "LinkedField",
      "name": "availablePresets",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": "availablePresets(limit:1,orderBy:[{\"rank\":\"ASC\"}])"
    }
  ],
  "type": "ModelCard",
  "abstractKey": null
};

(node as any).hash = "fc81b8c8eaa9150a8be8af3d299d9ddb";

export default node;
