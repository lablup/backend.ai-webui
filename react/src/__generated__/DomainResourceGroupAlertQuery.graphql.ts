/**
 * @generated SignedSource<<839efb2f29decbff291f0e2ed1280fb8>>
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
                "kind": "Variable",
                "name": "equals",
                "variableName": "domainId"
              }
            ],
            "kind": "ObjectValue",
            "name": "domainId"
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
            "name": "resourceGroupId"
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
    "concreteType": "DomainResourceGroupPage",
    "kind": "LinkedField",
    "name": "adminDomainResourceGroups",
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
    "cacheID": "2c2244fdd8a74875cd7f8f2023bad9a2",
    "id": null,
    "metadata": {},
    "name": "DomainResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query DomainResourceGroupAlertQuery(\n  $resourceGroupId: UUID!\n  $domainId: UUID!\n) {\n  allowed: adminDomainResourceGroups(filter: {resourceGroupId: {equals: $resourceGroupId}, domainId: {equals: $domainId}}, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "f86d4f7f082f036cd214b844a5d5f035";

export default node;
