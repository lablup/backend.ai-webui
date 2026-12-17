/**
 * @generated SignedSource<<176755d20bdc13f93c581b91f6bffa85>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppConfigScopeType = "DOMAIN" | "PUBLIC" | "USER" | "%future added value";
export type AdminAppConfigFragmentFilter = {
  AND?: ReadonlyArray<AdminAppConfigFragmentFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminAppConfigFragmentFilter> | null | undefined;
  OR?: ReadonlyArray<AdminAppConfigFragmentFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  definition?: AppConfigDefinitionRelationFilter | null | undefined;
  definitionId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  scopeId?: UUIDFilter | null | undefined;
  scopeType?: AppConfigScopeTypeEnumFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type AppConfigScopeTypeEnumFilter = {
  equals?: AppConfigScopeType | null | undefined;
  in?: ReadonlyArray<AppConfigScopeType> | null | undefined;
  notEquals?: AppConfigScopeType | null | undefined;
  notIn?: ReadonlyArray<AppConfigScopeType> | null | undefined;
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
export type AppConfigDefinitionRelationFilter = {
  every?: AppConfigDefinitionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: AppConfigDefinitionFilter | null | undefined;
  some?: AppConfigDefinitionFilter | null | undefined;
};
export type AppConfigDefinitionFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  name?: StringFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
};
export type AppConfigFixtureDiagnosticsSectionPurgeImpactQuery$variables = {
  filter: AdminAppConfigFragmentFilter;
};
export type AppConfigFixtureDiagnosticsSectionPurgeImpactQuery$data = {
  readonly adminAppConfigFragments: {
    readonly totalCount: number;
  };
};
export type AppConfigFixtureDiagnosticsSectionPurgeImpactQuery = {
  response: AppConfigFixtureDiagnosticsSectionPurgeImpactQuery$data;
  variables: AppConfigFixtureDiagnosticsSectionPurgeImpactQuery$variables;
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
      },
      {
        "kind": "Literal",
        "name": "offset",
        "value": 0
      }
    ],
    "concreteType": "AppConfigFragmentPage",
    "kind": "LinkedField",
    "name": "adminAppConfigFragments",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppConfigFixtureDiagnosticsSectionPurgeImpactQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppConfigFixtureDiagnosticsSectionPurgeImpactQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6d22f676185bf3039a19827187257adb",
    "id": null,
    "metadata": {},
    "name": "AppConfigFixtureDiagnosticsSectionPurgeImpactQuery",
    "operationKind": "query",
    "text": "query AppConfigFixtureDiagnosticsSectionPurgeImpactQuery(\n  $filter: AdminAppConfigFragmentFilter!\n) {\n  adminAppConfigFragments(filter: $filter, limit: 1, offset: 0) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "b559cb2519e044afc9080ac572b3c302";

export default node;
