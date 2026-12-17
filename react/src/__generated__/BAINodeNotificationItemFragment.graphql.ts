/**
 * @generated SignedSource<<5b7689d953fd26d91170d3ce7f7d7690>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAINodeNotificationItemFragment$data = {
  readonly __typename: "Session";
  readonly entityId?: string;
  readonly id: string;
  readonly name?: string;
  readonly sessionFrgmt?: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIComputeSessionNodeNotificationItemFragment">;
  } | null | undefined;
  readonly state?: SessionState;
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
          "name": "state",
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
          "name": "entityId",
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
            "type": "Session",
            "abstractKey": null
          },
          "kind": "AliasedInlineFragmentSpread",
          "name": "sessionFrgmt"
        }
      ],
      "type": "Session",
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

(node as any).hash = "5223d4cf52ffe0b5116638e4ba80c25a";

export default node;
