/**
 * @generated SignedSource<<06f3434b33d69f520dfc0fe99f18b44b>>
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
    readonly totalCount: number;
  }, unknown>;
  readonly storage: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type ResourcePoliciesPanelQuery = {
  response: ResourcePoliciesPanelQuery$data;
  variables: ResourcePoliciesPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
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
  "alias": "resource",
  "args": (v0/*: any*/),
  "concreteType": "ResourcePolicyPage",
  "kind": "LinkedField",
  "name": "adminResourcePolicies",
  "plural": false,
  "selections": (v1/*: any*/),
  "storageKey": "adminResourcePolicies(limit:1)"
},
v3 = {
  "alias": "storage",
  "args": (v0/*: any*/),
  "concreteType": "StoragePolicyPage",
  "kind": "LinkedField",
  "name": "adminStoragePolicies",
  "plural": false,
  "selections": (v1/*: any*/),
  "storageKey": "adminStoragePolicies(limit:1)"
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
        "field": (v2/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v3/*: any*/),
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
      (v2/*: any*/),
      (v3/*: any*/)
    ]
  },
  "params": {
    "cacheID": "6ab2768395a4d60d40012c476bacd0dc",
    "id": null,
    "metadata": {},
    "name": "ResourcePoliciesPanelQuery",
    "operationKind": "query",
    "text": "query ResourcePoliciesPanelQuery {\n  resource: adminResourcePolicies(limit: 1) {\n    totalCount\n  }\n  storage: adminStoragePolicies(limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "592a299839b937d05b5dfc2cbcedb284";

export default node;
