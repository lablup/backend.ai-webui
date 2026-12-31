/**
 * @generated SignedSource<<46323c788e098efbb227eebd7fedbbf1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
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
export type PresetIngressGatewayGroupSelectQuery$variables = {
  filter?: AdminIngressGatewayGroupFilter | null | undefined;
  limit: number;
  offset: number;
};
export type PresetIngressGatewayGroupSelectQuery$data = {
  readonly adminIngressGatewayGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly purpose: IngressGatewayGroupPurpose;
    }>;
    readonly totalCount: number;
  };
};
export type PresetIngressGatewayGroupSelectQuery = {
  response: PresetIngressGatewayGroupSelectQuery$data;
  variables: PresetIngressGatewayGroupSelectQuery$variables;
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
v3 = [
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
        "kind": "Literal",
        "name": "orderBy",
        "value": [
          {
            "name": "ASC"
          }
        ]
      }
    ],
    "concreteType": "IngressGatewayGroupPage",
    "kind": "LinkedField",
    "name": "adminIngressGatewayGroups",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "totalCount",
        "storageKey": null
      },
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
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "PresetIngressGatewayGroupSelectQuery",
    "selections": (v3/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "PresetIngressGatewayGroupSelectQuery",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "163729ac70c41ace02c624de9d9c4ac1",
    "id": null,
    "metadata": {},
    "name": "PresetIngressGatewayGroupSelectQuery",
    "operationKind": "query",
    "text": "query PresetIngressGatewayGroupSelectQuery(\n  $limit: Int!\n  $offset: Int!\n  $filter: AdminIngressGatewayGroupFilter\n) {\n  adminIngressGatewayGroups(limit: $limit, offset: $offset, filter: $filter, orderBy: [{name: ASC}]) {\n    totalCount\n    items {\n      id\n      entityId\n      name\n      purpose\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e3d79d039c54e8f9d661c1ca556c9c4c";

export default node;
