/**
 * @generated SignedSource<<cfab60a23c064716fdeb07afeba592d3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminDomainContainerRegistryFilter = {
  AND?: ReadonlyArray<AdminDomainContainerRegistryFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminDomainContainerRegistryFilter> | null | undefined;
  OR?: ReadonlyArray<AdminDomainContainerRegistryFilter> | null | undefined;
  containerRegistryId?: UUIDFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type ContainerRegistryListDomainRelationsQuery$variables = {
  filter?: AdminDomainContainerRegistryFilter | null | undefined;
  limit: number;
  skip: boolean;
};
export type ContainerRegistryListDomainRelationsQuery$data = {
  readonly adminDomainContainerRegistries?: {
    readonly items: ReadonlyArray<{
      readonly containerRegistryId: string;
      readonly id: string;
    }>;
  };
};
export type ContainerRegistryListDomainRelationsQuery = {
  response: ContainerRegistryListDomainRelationsQuery$data;
  variables: ContainerRegistryListDomainRelationsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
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
    "condition": "skip",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "filter"
          },
          {
            "kind": "Variable",
            "name": "limit",
            "variableName": "limit"
          }
        ],
        "concreteType": "DomainContainerRegistryPage",
        "kind": "LinkedField",
        "name": "adminDomainContainerRegistries",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "DomainContainerRegistry",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "containerRegistryId",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ContainerRegistryListDomainRelationsQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryListDomainRelationsQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "e5aa0cae7d8d3afe27c9ba427e2ae361",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryListDomainRelationsQuery",
    "operationKind": "query",
    "text": "query ContainerRegistryListDomainRelationsQuery(\n  $filter: AdminDomainContainerRegistryFilter\n  $limit: Int!\n  $skip: Boolean!\n) {\n  adminDomainContainerRegistries(filter: $filter, limit: $limit) @skip(if: $skip) {\n    items {\n      id\n      containerRegistryId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "cb0e2e1cd59b53f326d0ac0bf92155d8";

export default node;
