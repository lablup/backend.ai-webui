/**
 * @generated SignedSource<<f129640e87e65e3ec5122fa2e2d244db>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type IngressFrontendFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  ingressGroupId?: UUIDFilter | null | undefined;
  ingressGroupPurpose?: IngressGroupPurposeEnumFilter | null | undefined;
  port?: IntFilter | null | undefined;
  state?: IngressFrontendStateEnumFilter | null | undefined;
  subdomain?: StringFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type IngressFrontendStateEnumFilter = {
  equals?: IngressFrontendState | null | undefined;
  in?: ReadonlyArray<IngressFrontendState> | null | undefined;
  notEquals?: IngressFrontendState | null | undefined;
  notIn?: ReadonlyArray<IngressFrontendState> | null | undefined;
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
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type IngressGroupPurposeEnumFilter = {
  equals?: IngressGroupPurpose | null | undefined;
  in?: ReadonlyArray<IngressGroupPurpose> | null | undefined;
  notEquals?: IngressGroupPurpose | null | undefined;
  notIn?: ReadonlyArray<IngressGroupPurpose> | null | undefined;
};
export type IngressFrontendOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  port?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  subdomain?: OrderDirection | null | undefined;
};
export type IngressGroupAddressListQuery$variables = {
  filter?: IngressFrontendFilter | null | undefined;
  id: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressFrontendOrderBy> | null | undefined;
};
export type IngressGroupAddressListQuery$data = {
  readonly ingressGroup: {
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly appName: string | null | undefined;
        readonly entityType: string;
        readonly failureReason: string | null | undefined;
        readonly fieldId: string;
        readonly state: IngressFrontendState;
        readonly targetPort: number | null | undefined;
        readonly url: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGroupAddressListQuery = {
  response: IngressGroupAddressListQuery$data;
  variables: IngressGroupAddressListQuery$variables;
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
  "name": "id"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v5 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v6 = {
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
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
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
      "concreteType": "IngressFrontend",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fieldId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "entityType",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "appName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetPort",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "url",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "state",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "failureReason",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGroupAddressListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          (v6/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v0/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Operation",
    "name": "IngressGroupAddressListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          (v6/*: any*/),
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
    ]
  },
  "params": {
    "cacheID": "8dda1f6e976f44357bf7e73ac6a46521",
    "id": null,
    "metadata": {},
    "name": "IngressGroupAddressListQuery",
    "operationKind": "query",
    "text": "query IngressGroupAddressListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n  $filter: IngressFrontendFilter\n  $orderBy: [IngressFrontendOrderBy!]\n) {\n  ingressGroup(id: $id) {\n    ingressFrontends(limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        entityType\n        appName\n        targetPort\n        url\n        state\n        failureReason\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "f8cc5ed5c4eb95b2c3f514a6b80cfc3a";

export default node;
