/**
 * @generated SignedSource<<f2740f1f7bc8d7cf3082ddd4623392e4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type AuditLogActionKind = "BULK" | "GLOBAL" | "MEMBERSHIP" | "RELATION" | "SCOPE" | "SINGLE_ENTITY" | "%future added value";
export type AuditLogOperation = "CREATE" | "DELETE" | "GET" | "PURGE" | "RESTORE" | "SEARCH" | "UPDATE" | "%future added value";
export type AuditLogStatus = "DENIED" | "ERROR" | "SUCCESS" | "%future added value";
export type AdminAuditLogFilter = {
  AND?: ReadonlyArray<AdminAuditLogFilter> | null | undefined;
  NOT?: ReadonlyArray<AdminAuditLogFilter> | null | undefined;
  OR?: ReadonlyArray<AdminAuditLogFilter> | null | undefined;
  actedAs?: UUIDFilter | null | undefined;
  actionId?: UUIDFilter | null | undefined;
  actionKind?: AuditLogActionKindEnumFilter | null | undefined;
  actionName?: StringFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  entityType?: StringFilter | null | undefined;
  operation?: AuditLogOperationEnumFilter | null | undefined;
  requestId?: StringFilter | null | undefined;
  status?: AuditLogStatusEnumFilter | null | undefined;
  triggeredBy?: UUIDFilter | null | undefined;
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
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
};
export type AuditLogActionKindEnumFilter = {
  equals?: AuditLogActionKind | null | undefined;
  in?: ReadonlyArray<AuditLogActionKind> | null | undefined;
  notEquals?: AuditLogActionKind | null | undefined;
  notIn?: ReadonlyArray<AuditLogActionKind> | null | undefined;
};
export type AuditLogOperationEnumFilter = {
  equals?: AuditLogOperation | null | undefined;
  in?: ReadonlyArray<AuditLogOperation> | null | undefined;
  notEquals?: AuditLogOperation | null | undefined;
  notIn?: ReadonlyArray<AuditLogOperation> | null | undefined;
};
export type AuditLogStatusEnumFilter = {
  equals?: AuditLogStatus | null | undefined;
  in?: ReadonlyArray<AuditLogStatus> | null | undefined;
  notEquals?: AuditLogStatus | null | undefined;
  notIn?: ReadonlyArray<AuditLogStatus> | null | undefined;
};
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type FailuresByEntityTypePanelClusterQuery$variables = {
  filter: AdminAuditLogFilter;
  limit: number;
};
export type FailuresByEntityTypePanelClusterQuery$data = {
  readonly adminAuditLogAggregate: Result<{
    readonly groups: ReadonlyArray<{
      readonly count: number;
      readonly key: {
        readonly entityType: string | null | undefined;
      };
    }>;
    readonly total: {
      readonly count: number;
    };
  }, unknown>;
};
export type FailuresByEntityTypePanelClusterQuery = {
  response: FailuresByEntityTypePanelClusterQuery$data;
  variables: FailuresByEntityTypePanelClusterQuery$variables;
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
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "filter"
    },
    {
      "kind": "Literal",
      "name": "groupBy",
      "value": {
        "entityType": {
          "includeNull": false
        }
      }
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Literal",
      "name": "orderBy",
      "value": [
        {
          "count": "DESC"
        }
      ]
    }
  ],
  "concreteType": "AuditLogAggregate",
  "kind": "LinkedField",
  "name": "adminAuditLogAggregate",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "AuditLogAggregateValues",
      "kind": "LinkedField",
      "name": "total",
      "plural": false,
      "selections": [
        (v1/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "AuditLogAggregateGroup",
      "kind": "LinkedField",
      "name": "groups",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "AuditLogGroupKey",
          "kind": "LinkedField",
          "name": "key",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "entityType",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "FailuresByEntityTypePanelClusterQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v2/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FailuresByEntityTypePanelClusterQuery",
    "selections": [
      (v2/*: any*/)
    ]
  },
  "params": {
    "cacheID": "afbaaa193ef2cddb0821a6afbd38c22a",
    "id": null,
    "metadata": {},
    "name": "FailuresByEntityTypePanelClusterQuery",
    "operationKind": "query",
    "text": "query FailuresByEntityTypePanelClusterQuery(\n  $filter: AdminAuditLogFilter!\n  $limit: Int!\n) {\n  adminAuditLogAggregate(filter: $filter, groupBy: {entityType: {includeNull: false}}, orderBy: [{count: DESC}], limit: $limit) {\n    total {\n      count\n    }\n    groups {\n      key {\n        entityType\n      }\n      count\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8841aea13794d09b9accf84802fc2c61";

export default node;
