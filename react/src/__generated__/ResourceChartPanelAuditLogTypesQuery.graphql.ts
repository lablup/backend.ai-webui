/**
 * @generated SignedSource<<cf78b3eb47278bde72344b22f892769a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceChartPanelAuditLogTypesQuery$variables = {
  on: boolean;
};
export type ResourceChartPanelAuditLogTypesQuery$data = {
  readonly entityTypes?: {
    readonly items: ReadonlyArray<string>;
  } | null | undefined;
};
export type ResourceChartPanelAuditLogTypesQuery = {
  response: ResourceChartPanelAuditLogTypesQuery$data;
  variables: ResourceChartPanelAuditLogTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "on"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "concreteType": "EntityTypes",
  "kind": "LinkedField",
  "name": "entityTypes",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "items",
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
    "name": "ResourceChartPanelAuditLogTypesQuery",
    "selections": [
      {
        "condition": "on",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v1/*: any*/),
            "to": "NULL"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceChartPanelAuditLogTypesQuery",
    "selections": [
      {
        "condition": "on",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v1/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "917679178baff9a17e9e7971700a6b8a",
    "id": null,
    "metadata": {},
    "name": "ResourceChartPanelAuditLogTypesQuery",
    "operationKind": "query",
    "text": "query ResourceChartPanelAuditLogTypesQuery(\n  $on: Boolean!\n) {\n  entityTypes @include(if: $on) {\n    items\n  }\n}\n"
  }
};
})();

(node as any).hash = "11b04eee297093ac11e22508a3c926ff";

export default node;
