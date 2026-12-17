/**
 * @generated SignedSource<<336ab9521d3eebe45d81c483f99326f6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageGroupAssignmentModalOptionsQuery$variables = Record<PropertyKey, never>;
export type StorageGroupAssignmentModalOptionsQuery$data = {
  readonly adminStoragePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
  readonly adminStorageProfiles: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type StorageGroupAssignmentModalOptionsQuery = {
  response: StorageGroupAssignmentModalOptionsQuery$data;
  variables: StorageGroupAssignmentModalOptionsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = [
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = [
  (v1/*: any*/),
  (v2/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "StorageGroupAssignmentModalOptionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StoragePolicyPage",
        "kind": "LinkedField",
        "name": "adminStoragePolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": (v3/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": "adminStoragePolicies(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StorageProfilePage",
        "kind": "LinkedField",
        "name": "adminStorageProfiles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageProfile",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": (v3/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": "adminStorageProfiles(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "StorageGroupAssignmentModalOptionsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StoragePolicyPage",
        "kind": "LinkedField",
        "name": "adminStoragePolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": (v4/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": "adminStoragePolicies(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StorageProfilePage",
        "kind": "LinkedField",
        "name": "adminStorageProfiles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageProfile",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": (v4/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": "adminStorageProfiles(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "71d2dc03344cc7062b0b3e3d60ad17a3",
    "id": null,
    "metadata": {},
    "name": "StorageGroupAssignmentModalOptionsQuery",
    "operationKind": "query",
    "text": "query StorageGroupAssignmentModalOptionsQuery {\n  adminStoragePolicies(limit: 100, orderBy: [{name: ASC}]) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n  adminStorageProfiles(limit: 100, orderBy: [{name: ASC}]) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "00d2c47d63fd47a9ebce80243e8ba01c";

export default node;
