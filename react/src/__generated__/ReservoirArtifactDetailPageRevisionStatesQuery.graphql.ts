/**
 * @generated SignedSource<<b91a21b746496f333cfb5e924df85c89>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ReservoirArtifactDetailPageRevisionStatesQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type ReservoirArtifactDetailPageRevisionStatesQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly pullingAlert: {
      readonly " $fragmentSpreads": FragmentRefs<"BAIPullingArtifactRevisionAlertFragment">;
    } | null | undefined;
    readonly statusBadge: {
      readonly " $fragmentSpreads": FragmentRefs<"BAIArtifactStatusBadgeFragment">;
    } | null | undefined;
  } | null | undefined>;
};
export type ReservoirArtifactDetailPageRevisionStatesQuery = {
  response: ReservoirArtifactDetailPageRevisionStatesQuery$data;
  variables: ReservoirArtifactDetailPageRevisionStatesQuery$variables;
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
],
v2 = {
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ReservoirArtifactDetailPageRevisionStatesQuery",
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
          },
          {
            "fragment": {
              "kind": "InlineFragment",
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "BAIPullingArtifactRevisionAlertFragment"
                }
              ],
              "type": "ArtifactRevision",
              "abstractKey": null
            },
            "kind": "AliasedInlineFragmentSpread",
            "name": "pullingAlert"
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
    "name": "ReservoirArtifactDetailPageRevisionStatesQuery",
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
              (v2/*: any*/)
            ],
            "type": "ArtifactRevision",
            "abstractKey": null
          },
          {
            "kind": "InlineFragment",
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fieldId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "version",
                "storageKey": null
              },
              (v2/*: any*/)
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
    "cacheID": "d695df79b6c453bee9fe3df1279a943c",
    "id": null,
    "metadata": {},
    "name": "ReservoirArtifactDetailPageRevisionStatesQuery",
    "operationKind": "query",
    "text": "query ReservoirArtifactDetailPageRevisionStatesQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ...BAIArtifactStatusBadgeFragment\n    ...BAIPullingArtifactRevisionAlertFragment\n    id\n  }\n}\n\nfragment BAIArtifactStatusBadgeFragment on ArtifactRevision {\n  id\n  state\n  desiredState\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n\nfragment BAIPullingArtifactRevisionAlertFragment on ArtifactRevision {\n  id\n  fieldId\n  version\n  progress {\n    totalBytes\n    downloadedBytes\n  }\n}\n"
  }
};
})();

(node as any).hash = "38c9a4f7997aa9ce9278dc92377214cf";

export default node;
