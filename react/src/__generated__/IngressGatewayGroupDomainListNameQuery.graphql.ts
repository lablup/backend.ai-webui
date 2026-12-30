/**
 * @generated SignedSource<<e72dcf94ef3c7b8462826c5a9594a6ec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupDomainListNameQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  skip: boolean;
};
export type IngressGatewayGroupDomainListNameQuery$data = {
  readonly adminDomains?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type IngressGatewayGroupDomainListNameQuery = {
  response: IngressGatewayGroupDomainListNameQuery$data;
  variables: IngressGatewayGroupDomainListNameQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "ids"
          }
        ],
        "kind": "ObjectValue",
        "name": "entityId"
      },
      {
        "kind": "Literal",
        "name": "state",
        "value": {
          "in": [
            "READY",
            "DELETED",
            "PURGING"
          ]
        }
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayGroupDomainListNameQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "DomainPage",
            "kind": "LinkedField",
            "name": "adminDomains",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/),
                  (v3/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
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
    "name": "IngressGatewayGroupDomainListNameQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "DomainPage",
            "kind": "LinkedField",
            "name": "adminDomains",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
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
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "4358ed4cedd662a0f0d4f58046a1a83b",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupDomainListNameQuery",
    "operationKind": "query",
    "text": "query IngressGatewayGroupDomainListNameQuery(\n  $ids: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  adminDomains(filter: {entityId: {in: $ids}, state: {in: [READY, DELETED, PURGING]}}, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3a6691f4d6a8ceb6da85fee00a0da797";

export default node;
