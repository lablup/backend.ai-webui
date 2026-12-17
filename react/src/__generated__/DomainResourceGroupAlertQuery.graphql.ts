/**
 * @generated SignedSource<<60d9136e8094a9c344164fcc0329c9f3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainResourceGroupAlertQuery$variables = {
  domainId: string;
  resourceGroupId: string;
};
export type DomainResourceGroupAlertQuery$data = {
  readonly allowed: {
    readonly totalCount: number;
  };
};
export type DomainResourceGroupAlertQuery = {
  response: DomainResourceGroupAlertQuery$data;
  variables: DomainResourceGroupAlertQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroupId"
},
v2 = [
  {
    "alias": "allowed",
    "args": [
      {
        "fields": [
          {
            "fields": [
              {
                "fields": [
                  {
                    "fields": [
                      {
                        "kind": "Variable",
                        "name": "equals",
                        "variableName": "domainId"
                      }
                    ],
                    "kind": "ObjectValue",
                    "name": "domainId"
                  }
                ],
                "kind": "ObjectValue",
                "name": "some"
              }
            ],
            "kind": "ObjectValue",
            "name": "domains"
          },
          {
            "fields": [
              {
                "kind": "Variable",
                "name": "equals",
                "variableName": "resourceGroupId"
              }
            ],
            "kind": "ObjectValue",
            "name": "entityId"
          }
        ],
        "kind": "ObjectValue",
        "name": "filter"
      },
      {
        "kind": "Literal",
        "name": "limit",
        "value": 1
      }
    ],
    "concreteType": "ResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminResourceGroups",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "DomainResourceGroupAlertQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "DomainResourceGroupAlertQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "1a44e0075ec13684ef72c091581df27e",
    "id": null,
    "metadata": {},
    "name": "DomainResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query DomainResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n) {\n  allowed: adminResourceGroups(filter: {entityId: {equals: $resourceGroupId}, domains: {some: {domainId: {equals: $domainId}}}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "a591344cf295bb5dfc3197850a9674ac";

export default node;
