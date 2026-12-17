/**
 * @generated SignedSource<<8dcb9c596148dc9ba488a978e3a0e7cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumeState = "DELETED" | "READY" | "%future added value";
export type useStorageProxyDiagnosticsQuery$variables = Record<PropertyKey, never>;
export type useStorageProxyDiagnosticsQuery$data = {
  readonly adminStorageVolumes: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly state: StorageVolumeState;
      readonly storageBackend: {
        readonly name: string;
      } | null | undefined;
      readonly storageBackendId: string | null | undefined;
    }>;
  };
};
export type useStorageProxyDiagnosticsQuery = {
  response: useStorageProxyDiagnosticsQuery$data;
  variables: useStorageProxyDiagnosticsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "state": {
        "in": [
          "READY",
          "DELETED"
        ]
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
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
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "storageBackendId",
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
    "name": "useStorageProxyDiagnosticsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StorageVolumePage",
        "kind": "LinkedField",
        "name": "adminStorageVolumes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageVolume",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageBackend",
                "kind": "LinkedField",
                "name": "storageBackend",
                "plural": false,
                "selections": [
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminStorageVolumes(filter:{\"state\":{\"in\":[\"READY\",\"DELETED\"]}},limit:100)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useStorageProxyDiagnosticsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "StorageVolumePage",
        "kind": "LinkedField",
        "name": "adminStorageVolumes",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "StorageVolume",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "StorageBackend",
                "kind": "LinkedField",
                "name": "storageBackend",
                "plural": false,
                "selections": [
                  (v2/*: any*/),
                  (v5/*: any*/)
                ],
                "storageKey": null
              },
              (v5/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminStorageVolumes(filter:{\"state\":{\"in\":[\"READY\",\"DELETED\"]}},limit:100)"
      }
    ]
  },
  "params": {
    "cacheID": "f10da6bcd6a0e990c207edfa19228da1",
    "id": null,
    "metadata": {},
    "name": "useStorageProxyDiagnosticsQuery",
    "operationKind": "query",
    "text": "query useStorageProxyDiagnosticsQuery {\n  adminStorageVolumes(filter: {state: {in: [READY, DELETED]}}, limit: 100) {\n    items {\n      entityId\n      name\n      state\n      storageBackendId\n      storageBackend {\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fafbe6c374d83b372154c05a4e83cc5c";

export default node;
