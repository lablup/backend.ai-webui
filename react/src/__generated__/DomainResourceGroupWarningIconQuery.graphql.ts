/**
 * @generated SignedSource<<99a3b97d87f74520adc52226a8e78bbd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DomainResourceGroupWarningIconQuery$variables = {
  domainId: string;
  resourceGroupId: string;
};
export type DomainResourceGroupWarningIconQuery$data = {
  readonly allowed: {
    readonly totalCount: number;
  };
};
export type DomainResourceGroupWarningIconQuery = {
  response: DomainResourceGroupWarningIconQuery$data;
  variables: DomainResourceGroupWarningIconQuery$variables;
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
    "name": "DomainResourceGroupWarningIconQuery",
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
    "name": "DomainResourceGroupWarningIconQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "c2e8d54839032c4fea61b57415a6646d",
    "id": null,
    "metadata": {},
    "name": "DomainResourceGroupWarningIconQuery",
    "operationKind": "query",
    "text": "query DomainResourceGroupWarningIconQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n) {\n  allowed: adminResourceGroups(filter: {entityId: {equals: $resourceGroupId}, domains: {some: {domainId: {equals: $domainId}}}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "cd9ed572fb1a54e0cd440a32ec2d6f71";

export default node;
