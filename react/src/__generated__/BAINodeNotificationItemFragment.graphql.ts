/**
 * @generated SignedSource<<659fd47ab50ff1dba9b58b3f401e331d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAINodeNotificationItemFragment$data = {
  readonly __typename: "ComputeSessionNode";
  readonly id: string;
  readonly name?: string | null | undefined;
  readonly row_id?: string | null | undefined;
  readonly sessionFrgmt?: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIComputeSessionNodeNotificationItemFragment">;
  } | null | undefined;
  readonly status?: string | null | undefined;
  readonly vfolderFrgmt?: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIVirtualFolderNodeNotificationItemV2Fragment">;
  } | null | undefined;
  readonly " $fragmentType": "BAINodeNotificationItemFragment";
};
export type BAINodeNotificationItemFragment$key = {
  readonly " $data"?: BAINodeNotificationItemFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAINodeNotificationItemFragment">;
};

import BAINodeNotificationItemRefetchQuery_graphql from './BAINodeNotificationItemRefetchQuery.graphql';

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "__typename",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [
        "node"
      ],
      "operation": BAINodeNotificationItemRefetchQuery_graphql,
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "BAINodeNotificationItemFragment",
  "selections": [
    {
      "kind": "InlineFragment",
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "status",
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
          "name": "row_id",
          "storageKey": null
        },
        {
          "fragment": {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIComputeSessionNodeNotificationItemFragment"
              }
            ],
            "type": "ComputeSessionNode",
            "abstractKey": null
          },
          "kind": "AliasedInlineFragmentSpread",
          "name": "sessionFrgmt"
        }
      ],
      "type": "ComputeSessionNode",
      "abstractKey": null
    },
    {
      "kind": "InlineFragment",
      "selections": [
        (v0/*: any*/),
        {
          "fragment": {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIVirtualFolderNodeNotificationItemV2Fragment"
              }
            ],
            "type": "VFolder",
            "abstractKey": null
          },
          "kind": "AliasedInlineFragmentSpread",
          "name": "vfolderFrgmt"
        }
      ],
      "type": "VFolder",
      "abstractKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    }
  ],
  "type": "Node",
  "abstractKey": "__isNode"
};
})();

(node as any).hash = "c77dedc21132623a373532dd77e8fe57";

export default node;
