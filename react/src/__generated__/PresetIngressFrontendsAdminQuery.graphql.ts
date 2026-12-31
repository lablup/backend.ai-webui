/**
 * @generated SignedSource<<f7e561f53274c063763979b970ea511e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type PresetIngressFrontendsAdminQuery$variables = {
  skip: boolean;
};
export type PresetIngressFrontendsAdminQuery$data = {
  readonly adminIngressGatewayGroups?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly purpose: IngressGatewayGroupPurpose;
    }>;
  };
};
export type PresetIngressFrontendsAdminQuery = {
  response: PresetIngressFrontendsAdminQuery$data;
  variables: PresetIngressFrontendsAdminQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "purpose",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "PresetIngressFrontendsAdminQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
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
                  (v2/*: any*/),
                  (v3/*: any*/),
                  (v4/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "adminIngressGatewayGroups(limit:100)"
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
    "name": "PresetIngressFrontendsAdminQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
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
                  (v2/*: any*/),
                  (v3/*: any*/),
                  (v4/*: any*/),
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
      }
    ]
  },
  "params": {
    "cacheID": "8d3c783acd289a13f725d2d4d367ff5f",
    "id": null,
    "metadata": {},
    "name": "PresetIngressFrontendsAdminQuery",
    "operationKind": "query",
    "text": "query PresetIngressFrontendsAdminQuery(\n  $skip: Boolean!\n) {\n  adminIngressGatewayGroups(limit: 100) @skip(if: $skip) {\n    items {\n      entityId\n      name\n      purpose\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "0172572de008b12dfec228d33289c4ed";

export default node;
