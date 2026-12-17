/**
 * @generated SignedSource<<afc3ac97f29fdc97d58f867accd09fa0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type useAccessibleProjectsDomainQuery$variables = {
  domainName: string;
  lookup: boolean;
};
export type useAccessibleProjectsDomainQuery$data = {
  readonly adminDomains?: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  }, unknown>;
};
export type useAccessibleProjectsDomainQuery = {
  response: useAccessibleProjectsDomainQuery$data;
  variables: useAccessibleProjectsDomainQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainName"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "lookup"
  }
],
v1 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "equals",
            "variableName": "domainName"
          }
        ],
        "kind": "ObjectValue",
        "name": "name"
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  },
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "createdAt": "ASC"
      }
    ]
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useAccessibleProjectsDomainQuery",
    "selections": [
      {
        "condition": "lookup",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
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
                    (v2/*: any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            "to": "RESULT"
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
    "name": "useAccessibleProjectsDomainQuery",
    "selections": [
      {
        "condition": "lookup",
        "kind": "Condition",
        "passingValue": true,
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
    "cacheID": "eec5bff28ef544e5c49053ce7b30bad4",
    "id": null,
    "metadata": {},
    "name": "useAccessibleProjectsDomainQuery",
    "operationKind": "query",
    "text": "query useAccessibleProjectsDomainQuery(\n  $domainName: String!\n  $lookup: Boolean!\n) {\n  adminDomains(filter: {name: {equals: $domainName}}, orderBy: [{createdAt: ASC}], limit: 1) @include(if: $lookup) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b3a39d55468d3711de30758c72dfd563";

export default node;
