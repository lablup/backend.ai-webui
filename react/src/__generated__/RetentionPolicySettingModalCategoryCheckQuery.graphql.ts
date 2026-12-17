/**
 * @generated SignedSource<<c1f7f15ace2b090876f9101be052005c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RetentionCategory = "DEPLOYMENTS" | "LOGIN" | "LOGS" | "PROJECTS" | "ROLES_INVITATIONS" | "RUNTIME_OBSERVATIONS" | "SESSIONS" | "TRANSITION_HISTORY" | "USAGE_BUCKETS" | "USAGE_RECORDS" | "%future added value";
export type AdminRetentionPolicyFilter = {
  AND?: ReadonlyArray<AdminRetentionPolicyFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminRetentionPolicyFilter> | null | undefined;
  OR?: ReadonlyArray<AdminRetentionPolicyFilter> | null | undefined;
  category?: RetentionCategoryEnumFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  enabled?: boolean | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  lastSweptAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type RetentionCategoryEnumFilter = {
  equals?: RetentionCategory | null | undefined;
  in?: ReadonlyArray<RetentionCategory> | null | undefined;
  notEquals?: RetentionCategory | null | undefined;
  notIn?: ReadonlyArray<RetentionCategory> | null | undefined;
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
export type RetentionPolicySettingModalCategoryCheckQuery$variables = {
  filter?: AdminRetentionPolicyFilter | null | undefined;
};
export type RetentionPolicySettingModalCategoryCheckQuery$data = {
  readonly adminRetentionPolicies: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
    }>;
  };
};
export type RetentionPolicySettingModalCategoryCheckQuery = {
  response: RetentionPolicySettingModalCategoryCheckQuery$data;
  variables: RetentionPolicySettingModalCategoryCheckQuery$variables;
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
    "concreteType": "RetentionPolicyPage",
    "kind": "LinkedField",
    "name": "adminRetentionPolicies",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "RetentionPolicy",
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
    "name": "RetentionPolicySettingModalCategoryCheckQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RetentionPolicySettingModalCategoryCheckQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "07819423a849f38386eec9b1f5e8ff6e",
    "id": null,
    "metadata": {},
    "name": "RetentionPolicySettingModalCategoryCheckQuery",
    "operationKind": "query",
    "text": "query RetentionPolicySettingModalCategoryCheckQuery(\n  $filter: AdminRetentionPolicyFilter\n) {\n  adminRetentionPolicies(filter: $filter, limit: 1) {\n    items {\n      id\n      entityId\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "7908c23f6863996979e5a4fb2bf9e98e";

export default node;
