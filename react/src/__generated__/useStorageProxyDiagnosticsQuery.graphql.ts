/**
 * @generated SignedSource<<6797921fcfb53ec23288e4abff486b1a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type StorageVolumeState = "DELETED" | "READY" | "%future added value";
export type useStorageProxyDiagnosticsQuery$variables = {
  limit: number;
};
export type useStorageProxyDiagnosticsQuery$data = {
  readonly deleted: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly state: StorageVolumeState;
      readonly storageBackendId: string | null | undefined;
    }>;
  };
  readonly ready: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly state: StorageVolumeState;
      readonly storageBackendId: string | null | undefined;
    }>;
    readonly totalCount: number;
  };
};
export type useStorageProxyDiagnosticsQuery = {
  response: useStorageProxyDiagnosticsQuery$data;
  variables: useStorageProxyDiagnosticsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v2 = {
  "alias": null,
  "args": null,
  "concreteType": "StorageVolume",
  "kind": "LinkedField",
  "name": "items",
  "plural": true,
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
      "name": "entityId",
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
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "storageBackendId",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v3 = [
  {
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
      (v1/*: any*/)
    ],
    "concreteType": "StorageVolumePage",
    "kind": "LinkedField",
    "name": "adminStorageVolumes",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      },
      (v2/*: any*/)
    ],
    "storageKey": null
  },
  {
    "alias": "deleted",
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
      (v1/*: any*/)
    ],
    "concreteType": "StorageVolumePage",
    "kind": "LinkedField",
    "name": "adminStorageVolumes",
    "plural": false,
    "selections": [
      (v2/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useStorageProxyDiagnosticsQuery",
    "selections": (v3/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useStorageProxyDiagnosticsQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "2ba14094b5bc8b3e61ca26c0f628e89f",
    "id": null,
    "metadata": {},
    "name": "useStorageProxyDiagnosticsQuery",
    "operationKind": "query",
    "text": "query useStorageProxyDiagnosticsQuery(\n  $limit: Int!\n) {\n  ready: adminStorageVolumes(filter: {state: {equals: READY}}, limit: $limit) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      state\n      storageBackendId\n    }\n  }\n  deleted: adminStorageVolumes(filter: {state: {equals: DELETED}}, limit: $limit) {\n    items {\n      id\n      entityId\n      name\n      state\n      storageBackendId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0e67c81c5e9a1b86573d05aa366229ed";

export default node;
