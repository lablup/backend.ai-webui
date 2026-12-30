/**
 * @generated SignedSource<<0769525021000305f4e0d3e4aa39f712>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminIngressGatewayGroupFilter = {
  AND?: ReadonlyArray<AdminIngressGatewayGroupFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminIngressGatewayGroupFilter> | null | undefined;
  OR?: ReadonlyArray<AdminIngressGatewayGroupFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  isDefault?: boolean | null | undefined;
  name?: StringFilter | null | undefined;
  purpose?: IngressGatewayGroupPurposeEnumFilter | null | undefined;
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
export type IngressGatewayGroupPurposeEnumFilter = {
  equals?: IngressGatewayGroupPurpose | null | undefined;
  in?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
  notEquals?: IngressGatewayGroupPurpose | null | undefined;
  notIn?: ReadonlyArray<IngressGatewayGroupPurpose> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGatewayGroupOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type AdminIngressGatewayGroupListPageQuery$variables = {
  filter?: AdminIngressGatewayGroupFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressGatewayGroupOrderBy> | null | undefined;
};
export type AdminIngressGatewayGroupListPageQuery$data = {
  readonly adminIngressGatewayGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly ingressFrontends: {
        readonly totalCount: number;
      };
      readonly ingressGateways: {
        readonly totalCount: number;
      };
      readonly isDefault: boolean;
      readonly name: string;
      readonly network: IngressGatewayGroupNetwork;
      readonly purpose: IngressGatewayGroupPurpose;
      readonly wildcardDomain: string | null | undefined;
    }>;
    readonly totalCount: number;
  };
};
export type AdminIngressGatewayGroupListPageQuery = {
  response: AdminIngressGatewayGroupListPageQuery$data;
  variables: AdminIngressGatewayGroupListPageQuery$variables;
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
    "concreteType": "IngressGatewayGroupPage",
    "kind": "LinkedField",
    "name": "adminIngressGatewayGroups",
    "plural": false,
    "selections": [
      (v4/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "IngressGatewayGroup",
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
            "concreteType": "IngressGatewayPage",
            "kind": "LinkedField",
            "name": "ingressGateways",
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
    "name": "AdminIngressGatewayGroupListPageQuery",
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
    "name": "AdminIngressGatewayGroupListPageQuery",
    "selections": (v6/*: any*/)
  },
  "params": {
    "cacheID": "274bfbc9913207e8d5751e7ce74560a7",
    "id": null,
    "metadata": {},
    "name": "AdminIngressGatewayGroupListPageQuery",
    "operationKind": "query",
    "text": "query AdminIngressGatewayGroupListPageQuery(\n  $limit: Int!\n  $offset: Int!\n  $filter: AdminIngressGatewayGroupFilter\n  $orderBy: [IngressGatewayGroupOrderBy!]\n) {\n  adminIngressGatewayGroups(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      purpose\n      network\n      wildcardDomain\n      isDefault\n      ingressGateways {\n        totalCount\n      }\n      ingressFrontends {\n        totalCount\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "96648d3ed4f97df184890b314d304889";

export default node;
