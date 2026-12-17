/**
 * @generated SignedSource<<f046ba69b77d395f617c6688f27d00b0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ClientIPMaskingMode = "DROP" | "NONE" | "TRUNCATE" | "%future added value";
export type ClientIPMaskingTarget = "AUDIT_LOGS" | "DEFAULT" | "LOGIN_HISTORY" | "%future added value";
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
export type ClientIpMaskingPolicySettingModalTargetCheckQuery$variables = {
  filter?: AdminClientIPMaskingPolicyFilter | null | undefined;
};
export type ClientIpMaskingPolicySettingModalTargetCheckQuery$data = {
  readonly adminClientIpMaskingPolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
    }>;
  };
};
export type ClientIpMaskingPolicySettingModalTargetCheckQuery = {
  response: ClientIpMaskingPolicySettingModalTargetCheckQuery$data;
  variables: ClientIpMaskingPolicySettingModalTargetCheckQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "filter"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "filter",
        "variableName": "filter"
      },
      {
        "kind": "Literal",
        "name": "limit",
        "value": 1
      }
    ],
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ClientIpMaskingPolicySettingModalTargetCheckQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ClientIpMaskingPolicySettingModalTargetCheckQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "df41ddec1099310a0644f8912f8fcc83",
    "id": null,
    "metadata": {},
    "name": "ClientIpMaskingPolicySettingModalTargetCheckQuery",
    "operationKind": "query",
    "text": "query ClientIpMaskingPolicySettingModalTargetCheckQuery(\n  $filter: AdminClientIPMaskingPolicyFilter\n) {\n  adminClientIpMaskingPolicies(filter: $filter, limit: 1) {\n    items {\n      id\n      entityId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "80fdee68d7f6890c0750fd1ae1836d86";

export default node;
