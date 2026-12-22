/**
 * @generated SignedSource<<92697ab0ff8e26740eaa24341b4e34a4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DashboardPanelModalStorageVolumesQuery$variables = Record<PropertyKey, never>;
export type DashboardPanelModalStorageVolumesQuery$data = {
  readonly adminStorageVolumes: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  } | null | undefined;
};
export type DashboardPanelModalStorageVolumesQuery = {
  response: DashboardPanelModalStorageVolumesQuery$data;
  variables: DashboardPanelModalStorageVolumesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "alias": null,
  "args": [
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
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "adminStorageVolumes(limit:100,orderBy:[{\"name\":\"ASC\"}])"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DashboardPanelModalStorageVolumesQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v0/*: any*/),
        "to": "NULL"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "DashboardPanelModalStorageVolumesQuery",
    "selections": [
      (v0/*: any*/)
    ]
  },
  "params": {
    "cacheID": "0e1363793bad74d1db8014eba9c688fd",
    "id": null,
    "metadata": {},
    "name": "DashboardPanelModalStorageVolumesQuery",
    "operationKind": "query",
    "text": "query DashboardPanelModalStorageVolumesQuery {\n  adminStorageVolumes(orderBy: [{name: ASC}], limit: 100) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "66b53e9f935780b9857ef7245461f973";

export default node;
