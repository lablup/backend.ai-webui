/**
 * @generated SignedSource<<f289d01be8987444abc74236441a9703>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type PresetIngressGatewayGroupSelectSelectedQuery$variables = Record<PropertyKey, never>;
export type PresetIngressGatewayGroupSelectSelectedQuery$data = {
  readonly adminIngressGatewayGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly purpose: IngressGatewayGroupPurpose;
    }>;
  };
};
export type PresetIngressGatewayGroupSelectSelectedQuery = {
  response: PresetIngressGatewayGroupSelectSelectedQuery$data;
  variables: PresetIngressGatewayGroupSelectSelectedQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
  "name": "purpose",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "PresetIngressGatewayGroupSelectSelectedQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "IngressGatewayGroupPage",
        "kind": "LinkedField",
        "name": "adminIngressGatewayGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressGatewayGroup",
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
        "storageKey": "adminIngressGatewayGroups(limit:100)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "PresetIngressGatewayGroupSelectSelectedQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "IngressGatewayGroupPage",
        "kind": "LinkedField",
        "name": "adminIngressGatewayGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressGatewayGroup",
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
        "storageKey": "adminIngressGatewayGroups(limit:100)"
      }
    ]
  },
  "params": {
    "cacheID": "03e0cb5db7305e7127d879b6b85b2c14",
    "id": null,
    "metadata": {},
    "name": "PresetIngressGatewayGroupSelectSelectedQuery",
    "operationKind": "query",
    "text": "query PresetIngressGatewayGroupSelectSelectedQuery {\n  adminIngressGatewayGroups(limit: 100) {\n    items {\n      entityId\n      name\n      purpose\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b74c6c31e7d1da174dcdbdc063a15471";

export default node;
