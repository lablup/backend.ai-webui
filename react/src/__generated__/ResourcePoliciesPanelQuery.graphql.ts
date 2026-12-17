/**
 * @generated SignedSource<<2ef9c65856773018e0c0d077aec50e4b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type ResourcePoliciesPanelQuery$variables = Record<PropertyKey, never>;
export type ResourcePoliciesPanelQuery$data = {
  readonly resource: Result<{
    readonly total: {
      readonly count: number;
    };
  }, unknown>;
  readonly storage: Result<{
    readonly total: {
      readonly count: number;
    };
  }, unknown>;
};
export type ResourcePoliciesPanelQuery = {
  response: ResourcePoliciesPanelQuery$data;
  variables: ResourcePoliciesPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "count",
    "storageKey": null
  }
],
v1 = {
  "alias": "resource",
  "args": null,
  "concreteType": "ResourcePolicyAggregate",
  "kind": "LinkedField",
  "name": "adminResourcePolicyAggregate",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourcePolicyAggregateValues",
      "kind": "LinkedField",
      "name": "total",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    }
  ],
  "storageKey": null
},
v2 = {
  "alias": "storage",
  "args": null,
  "concreteType": "StoragePolicyAggregate",
  "kind": "LinkedField",
  "name": "adminStoragePolicyAggregate",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "StoragePolicyAggregateValues",
      "kind": "LinkedField",
      "name": "total",
      "plural": false,
      "selections": (v0/*: any*/),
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
    "name": "ResourcePoliciesPanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v1/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v2/*: any*/),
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
    "name": "ResourcePoliciesPanelQuery",
    "selections": [
      (v1/*: any*/),
      (v2/*: any*/)
    ]
  },
  "params": {
    "cacheID": "aa5ecb029378fc66da0a50880c0c1c37",
    "id": null,
    "metadata": {},
    "name": "ResourcePoliciesPanelQuery",
    "operationKind": "query",
    "text": "query ResourcePoliciesPanelQuery {\n  resource: adminResourcePolicyAggregate {\n    total {\n      count\n    }\n  }\n  storage: adminStoragePolicyAggregate {\n    total {\n      count\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "78e6cc3cf2a8349c8760482cfe72c044";

export default node;
