/**
 * @generated SignedSource<<f89709d36d5247c43b4ea101f7971459>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminIngressGroupFilter = {
  AND?: ReadonlyArray<AdminIngressGroupFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminIngressGroupFilter> | null | undefined;
  OR?: ReadonlyArray<AdminIngressGroupFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  isDefault?: boolean | null | undefined;
  name?: StringFilter | null | undefined;
  purpose?: IngressGroupPurposeEnumFilter | null | undefined;
};
export type StringFilter = {
  contains?: string | null | undefined;
  endsWith?: string | null | undefined;
  equals?: string | null | undefined;
  iContains?: string | null | undefined;
  iEndsWith?: string | null | undefined;
  iEquals?: string | null | undefined;
  iIn?: ReadonlyArray<string> | null | undefined;
  iNotContains?: string | null | undefined;
  iNotEndsWith?: string | null | undefined;
  iNotEquals?: string | null | undefined;
  iNotIn?: ReadonlyArray<string> | null | undefined;
  iNotStartsWith?: string | null | undefined;
  iStartsWith?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notContains?: string | null | undefined;
  notEndsWith?: string | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
  notStartsWith?: string | null | undefined;
  startsWith?: string | null | undefined;
};
export type IngressGroupPurposeEnumFilter = {
  equals?: IngressGroupPurpose | null | undefined;
  in?: ReadonlyArray<IngressGroupPurpose> | null | undefined;
  notEquals?: IngressGroupPurpose | null | undefined;
  notIn?: ReadonlyArray<IngressGroupPurpose> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGroupOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type AdminIngressGroupListPageQuery$variables = {
  filter?: AdminIngressGroupFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressGroupOrderBy> | null | undefined;
};
export type AdminIngressGroupListPageQuery$data = {
  readonly adminIngressGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly ingressFrontends: {
        readonly totalCount: number;
      };
      readonly ingresses: {
        readonly totalCount: number;
      };
      readonly isDefault: boolean;
      readonly name: string;
      readonly network: IngressGroupNetwork;
      readonly purpose: IngressGroupPurpose;
      readonly wildcardDomain: string | null | undefined;
    }>;
    readonly totalCount: number;
  };
};
export type AdminIngressGroupListPageQuery = {
  response: AdminIngressGroupListPageQuery$data;
  variables: AdminIngressGroupListPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v5 = [
  (v4/*: any*/)
],
v6 = [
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
      },
      {
        "kind": "Variable",
        "name": "offset",
        "variableName": "offset"
      },
      {
        "kind": "Variable",
        "name": "orderBy",
        "variableName": "orderBy"
      }
    ],
    "concreteType": "IngressGroupPage",
    "kind": "LinkedField",
    "name": "adminIngressGroups",
    "plural": false,
    "selections": [
      (v4/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "IngressGroup",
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
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "purpose",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "network",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "wildcardDomain",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "isDefault",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressPage",
            "kind": "LinkedField",
            "name": "ingresses",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "IngressFrontendPage",
            "kind": "LinkedField",
            "name": "ingressFrontends",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          }
        ],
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
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminIngressGroupListPageQuery",
    "selections": (v6/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminIngressGroupListPageQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "e9f1b9a9d3132e181e23e11202942ba6",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGroupListPageQuery",
    "operationKind": "query",
    "text": "query AdminIngressGroupListPageQuery(\n  $limit: Int!\n  $offset: Int!\n  $filter: AdminIngressGroupFilter\n  $orderBy: [IngressGroupOrderBy!]\n) {\n  adminIngressGroups(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      purpose\n      network\n      wildcardDomain\n      isDefault\n      ingresses {\n        totalCount\n      }\n      ingressFrontends {\n        totalCount\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "cf117db4526a551c35927fa449e52d4e";

export default node;
