/**
 * @generated SignedSource<<924aa80fe8d6d7f76739083b908491b3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MaintenanceSettingListNamespacesQuery$variables = {
  limit: number;
  offset: number;
};
export type MaintenanceSettingListNamespacesQuery$data = {
  readonly adminContainerRegistryNamespaces: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
    }>;
    readonly totalCount: number;
  };
};
export type MaintenanceSettingListNamespacesQuery = {
  response: MaintenanceSettingListNamespacesQuery$data;
  variables: MaintenanceSettingListNamespacesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "limit",
        "variableName": "limit"
      },
      {
        "kind": "Variable",
        "name": "offset",
        "variableName": "offset"
      },
      {
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "namespace": "ASC"
          }
        ]
      }
    ],
    "concreteType": "ContainerRegistryNamespacePage",
    "kind": "LinkedField",
    "name": "adminContainerRegistryNamespaces",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ContainerRegistryNamespace",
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
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "MaintenanceSettingListNamespacesQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "MaintenanceSettingListNamespacesQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "acebd9fefd760b1d8497daf715803846",
    "id": null,
    "metadata": {},
    "name": "MaintenanceSettingListNamespacesQuery",
    "operationKind": "query",
    "text": "query MaintenanceSettingListNamespacesQuery(\n  $limit: Int!\n  $offset: Int!\n) {\n  adminContainerRegistryNamespaces(orderBy: [{namespace: ASC}], limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      entityId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9d97764ad0b2899f8482f10ecfdef24b";

export default node;
