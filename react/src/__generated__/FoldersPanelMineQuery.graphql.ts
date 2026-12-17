/**
 * @generated SignedSource<<f169a450706f9ae63d438e573efe4e97>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type FoldersPanelMineQuery$variables = Record<PropertyKey, never>;
export type FoldersPanelMineQuery$data = {
  readonly myUser: Result<{
    readonly storagePolicy: {
      readonly maxVfolderCount: number | null | undefined;
    } | null | undefined;
  }, unknown>;
  readonly ready: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly trash: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type FoldersPanelMineQuery = {
  response: FoldersPanelMineQuery$data;
  variables: FoldersPanelMineQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v1 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v2 = {
  "alias": "ready",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "READY"
        }
      }
    },
    (v0/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "myVFolders",
  "plural": false,
  "selections": (v1/*: any*/),
  "storageKey": "myVFolders(filter:{\"state\":{\"equals\":\"READY\"}},limit:1)"
},
v3 = {
  "alias": "trash",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "DELETED"
        }
      }
    },
    (v0/*: any*/)
  ],
  "concreteType": "VFolderPage",
  "kind": "LinkedField",
  "name": "myVFolders",
  "plural": false,
  "selections": (v1/*: any*/),
  "storageKey": "myVFolders(filter:{\"state\":{\"equals\":\"DELETED\"}},limit:1)"
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxVfolderCount",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "FoldersPanelMineQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v2/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v3/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": null,
          "concreteType": "User",
          "kind": "LinkedField",
          "name": "myUser",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "StoragePolicy",
              "kind": "LinkedField",
              "name": "storagePolicy",
              "plural": false,
              "selections": [
                (v4/*: any*/)
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "FoldersPanelMineQuery",
    "selections": [
      (v2/*: any*/),
      (v3/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "storagePolicy",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/)
            ],
            "storageKey": null
          },
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "8d4c3182965fc5c05db054016d34beb5",
    "id": null,
    "metadata": {},
    "name": "FoldersPanelMineQuery",
    "operationKind": "query",
    "text": "query FoldersPanelMineQuery {\n  ready: myVFolders(filter: {state: {equals: READY}}, limit: 1) {\n    totalCount\n  }\n  trash: myVFolders(filter: {state: {equals: DELETED}}, limit: 1) {\n    totalCount\n  }\n  myUser {\n    storagePolicy {\n      maxVfolderCount\n      id\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b5457756fc8c70c32f870ff988ed2272";

export default node;
