/**
 * @generated SignedSource<<abc653db374f6ec7fa937cc0459c51c6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type QuotaSettingModalPoliciesQuery$variables = Record<PropertyKey, never>;
export type QuotaSettingModalPoliciesQuery$data = {
  readonly adminStoragePolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly maxQuotaScopeSize: number | null | undefined;
      readonly name: string;
    }>;
  };
};
export type QuotaSettingModalPoliciesQuery = {
  response: QuotaSettingModalPoliciesQuery$data;
  variables: QuotaSettingModalPoliciesQuery$variables;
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
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "maxQuotaScopeSize",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "QuotaSettingModalPoliciesQuery",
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
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminStoragePolicies(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "QuotaSettingModalPoliciesQuery",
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
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminStoragePolicies(limit:100,orderBy:[{\"name\":\"ASC\"}])"
      }
    ]
  },
  "params": {
    "cacheID": "9003190aa0cc7253b74865d026d14309",
    "id": null,
    "metadata": {},
    "name": "QuotaSettingModalPoliciesQuery",
    "operationKind": "query",
    "text": "query QuotaSettingModalPoliciesQuery {\n  adminStoragePolicies(limit: 100, orderBy: [{name: ASC}]) {\n    items {\n      entityId\n      name\n      maxQuotaScopeSize\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "13b0ca7ef578de7691aedce2d5683828";

export default node;
