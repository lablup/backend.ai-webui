/**
 * @generated SignedSource<<98a3415e809ea522c2459f3635f30581>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClientIPMaskingMode = "DROP" | "NONE" | "TRUNCATE" | "%future added value";
export type ClientIPMaskingTarget = "AUDIT_LOGS" | "DEFAULT" | "LOGIN_HISTORY" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type AdminClientIPMaskingPolicyFilter = {
  AND?: ReadonlyArray<AdminClientIPMaskingPolicyFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminClientIPMaskingPolicyFilter> | null | undefined;
  OR?: ReadonlyArray<AdminClientIPMaskingPolicyFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  mode?: ClientIPMaskingModeEnumFilter | null | undefined;
  targetType?: ClientIPMaskingTargetEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type ClientIPMaskingTargetEnumFilter = {
  equals?: ClientIPMaskingTarget | null | undefined;
  in?: ReadonlyArray<ClientIPMaskingTarget> | null | undefined;
  notEquals?: ClientIPMaskingTarget | null | undefined;
  notIn?: ReadonlyArray<ClientIPMaskingTarget> | null | undefined;
};
export type ClientIPMaskingModeEnumFilter = {
  equals?: ClientIPMaskingMode | null | undefined;
  in?: ReadonlyArray<ClientIPMaskingMode> | null | undefined;
  notEquals?: ClientIPMaskingMode | null | undefined;
  notIn?: ReadonlyArray<ClientIPMaskingMode> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type EntityLabelRelationFilter = {
  every?: EntityLabelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: EntityLabelFilter | null | undefined;
  some?: EntityLabelFilter | null | undefined;
};
export type EntityLabelFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  value?: StringFilter | null | undefined;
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
export type ClientIPMaskingPolicyOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  updatedAt?: OrderDirection | null | undefined;
};
export type AdminClientIpMaskingPolicyListQuery$variables = {
  filter?: AdminClientIPMaskingPolicyFilter | null | undefined;
  limit?: number | null | undefined;
  orderBy?: ReadonlyArray<ClientIPMaskingPolicyOrderBy> | null | undefined;
};
export type AdminClientIpMaskingPolicyListQuery$data = {
  readonly adminClientIpMaskingPolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly ipv4Prefix: number | null | undefined;
      readonly ipv6Prefix: number | null | undefined;
      readonly mode: ClientIPMaskingMode;
      readonly targetType: ClientIPMaskingTarget;
      readonly updatedAt: string;
      readonly " $fragmentSpreads": FragmentRefs<"ClientIpMaskingPolicySettingModalFragment">;
    }>;
  };
};
export type AdminClientIpMaskingPolicyListQuery = {
  response: AdminClientIpMaskingPolicyListQuery$data;
  variables: AdminClientIpMaskingPolicyListQuery$variables;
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
  "name": "orderBy"
},
v3 = [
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
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetType",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mode",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ipv4Prefix",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ipv6Prefix",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "updatedAt",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminClientIpMaskingPolicyListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "ClientIPMaskingPolicyPage",
        "kind": "LinkedField",
        "name": "adminClientIpMaskingPolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ClientIPMaskingPolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "ClientIpMaskingPolicySettingModalFragment"
              }
            ],
            "storageKey": null
          }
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
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminClientIpMaskingPolicyListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "ClientIPMaskingPolicyPage",
        "kind": "LinkedField",
        "name": "adminClientIpMaskingPolicies",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ClientIPMaskingPolicy",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a6c6acbbddd31eb88e370a5715ebd92f",
    "id": null,
    "metadata": {},
    "name": "AdminClientIpMaskingPolicyListQuery",
    "operationKind": "query",
    "text": "query AdminClientIpMaskingPolicyListQuery(\n  $filter: AdminClientIPMaskingPolicyFilter\n  $orderBy: [ClientIPMaskingPolicyOrderBy!]\n  $limit: Int\n) {\n  adminClientIpMaskingPolicies(filter: $filter, orderBy: $orderBy, limit: $limit) {\n    items {\n      id\n      entityId\n      targetType\n      mode\n      ipv4Prefix\n      ipv6Prefix\n      updatedAt\n      ...ClientIpMaskingPolicySettingModalFragment\n    }\n  }\n}\n\nfragment ClientIpMaskingPolicySettingModalFragment on ClientIPMaskingPolicy {\n  id\n  entityId\n  targetType\n  mode\n  ipv4Prefix\n  ipv6Prefix\n}\n"
  }
};
})();

(node as any).hash = "11265b3f5a2c403f10eed545c5e7b377";

export default node;
