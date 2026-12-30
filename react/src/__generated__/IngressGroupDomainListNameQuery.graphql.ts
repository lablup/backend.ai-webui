/**
 * @generated SignedSource<<e69a40cc0225e3cd9ece3d690a407155>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupDomainListNameQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  skip: boolean;
};
export type IngressGroupDomainListNameQuery$data = {
  readonly adminDomains?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
};
export type IngressGroupDomainListNameQuery = {
  response: IngressGroupDomainListNameQuery$data;
  variables: IngressGroupDomainListNameQuery$variables;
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
    "name": "IngressGroupDomainListNameQuery",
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
    "name": "IngressGroupDomainListNameQuery",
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
    "cacheID": "7e23f54fce24e2281d4f76eeaccdca55",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDomainListNameQuery",
    "operationKind": "query",
    "text": "query IngressGroupDomainListNameQuery(\n  $ids: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  adminDomains(filter: {entityId: {in: $ids}, state: {in: [READY, DELETED, PURGING]}}, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      name\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "ac7c0900caa06d9cd2abd922dab1990f";

export default node;
