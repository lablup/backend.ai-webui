/**
 * @generated SignedSource<<20ff47ed37cd4e9588e0f480e3bd3be3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DashboardPanelModalEntityTypesQuery$variables = Record<PropertyKey, never>;
export type DashboardPanelModalEntityTypesQuery$data = {
  readonly entityTypes: {
    readonly items: ReadonlyArray<string>;
  } | null | undefined;
};
export type DashboardPanelModalEntityTypesQuery = {
  response: DashboardPanelModalEntityTypesQuery$data;
  variables: DashboardPanelModalEntityTypesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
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
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "DashboardPanelModalEntityTypesQuery",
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
    "name": "DashboardPanelModalEntityTypesQuery",
    "selections": [
      (v0/*: any*/)
    ]
  },
  "params": {
    "cacheID": "668b039cf2e1a142e0f7ea0b5bf30a4b",
    "id": null,
    "metadata": {},
    "name": "DashboardPanelModalEntityTypesQuery",
    "operationKind": "query",
    "text": "query DashboardPanelModalEntityTypesQuery {\n  entityTypes {\n    items\n  }\n}\n"
  }
};
})();

(node as any).hash = "b70e20a41fc986cd514abe051388333e";

export default node;
