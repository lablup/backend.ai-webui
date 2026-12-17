/**
 * @generated SignedSource<<d3968aa9aba25895979c956bbd8cf96e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ReservoirPageRevisionStatesQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type ReservoirPageRevisionStatesQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly statusBadge: {
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
    } | null | undefined;
  } | null | undefined>;
};
export type ReservoirPageRevisionStatesQuery = {
  response: ReservoirPageRevisionStatesQuery$data;
  variables: ReservoirPageRevisionStatesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ReservoirPageRevisionStatesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "BAIArtifactStatusBadgeFragment"
                }
              ],
              "type": "ArtifactRevision",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "statusBadge"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ReservoirPageRevisionStatesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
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
                "name": "desiredState",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ArtifactImportProgress",
                "kind": "LinkedField",
                "name": "progress",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "totalBytes",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "downloadedBytes",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "type": "ArtifactRevision",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e497bceb4030ff9280d08290692a612e",
    "id": null,
    "metadata": {},
    "name": "ReservoirPageRevisionStatesQuery",
    "operationKind": "query",
    "text": "query ReservoirPageRevisionStatesQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ...BAIArtifactStatusBadgeFragment\n    id\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "dae8cfa5e5f529039eb094376191c46f";

export default node;
