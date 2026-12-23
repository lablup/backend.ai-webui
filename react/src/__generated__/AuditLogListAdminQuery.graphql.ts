/**
 * @generated SignedSource<<5ec89b8af92794b942e0a50d69b51599>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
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
export type AuditLogListAdminQuery$variables = {
  filter?: AdminAuditLogFilter | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
};
export type AuditLogListAdminQuery$data = {
  readonly logs: {
    readonly items: ReadonlyArray<{
      readonly actionName: string;
      readonly createdAt: string;
      readonly description: string;
      readonly entityId: string | null | undefined;
      readonly entityType: string | null | undefined;
      readonly id: string;
      readonly requestId: string | null | undefined;
      readonly status: AuditLogStatus;
      readonly triggeredBy: string | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"BAIAuditLogNodesFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type AuditLogListAdminQuery = {
  response: AuditLogListAdminQuery$data;
  variables: AuditLogListAdminQuery$variables;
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
    "name": "offset"
  }
],
v1 = [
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
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "actionName",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "description",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "requestId",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityType",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "triggeredBy",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AuditLogListAdminQuery",
    "selections": [
      {
        "alias": "logs",
        "args": (v1/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "adminAuditLogs",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AuditLog",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIAuditLogNodesFragment"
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AuditLogListAdminQuery",
    "selections": [
      {
        "alias": "logs",
        "args": (v1/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "adminAuditLogs",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "AuditLog",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "operation",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "durationMs",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "actionId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "clientIp",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "b71b503e3d02072a41f77e4155d4b6ad",
    "id": null,
    "metadata": {},
    "name": "AuditLogListAdminQuery",
    "operationKind": "query",
    "text": "query AuditLogListAdminQuery(\n  $filter: AdminAuditLogFilter\n  $limit: Int\n  $offset: Int\n) {\n  logs: adminAuditLogs(filter: $filter, limit: $limit, offset: $offset) {\n    totalCount\n    items {\n      id\n      createdAt\n      actionName\n      status\n      description\n      requestId\n      entityType\n      entityId\n      triggeredBy\n      ...BAIAuditLogNodesFragment\n    }\n  }\n}\n\nfragment BAIAuditLogNodesFragment on AuditLog {\n  id\n  createdAt\n  actionName\n  operation\n  status\n  description\n  durationMs\n  requestId\n  actionId\n  entityType\n  entityId\n  triggeredBy\n  clientIp\n}\n"
  }
};
})();

(node as any).hash = "6c0c005e5f3ba58e5b9b9f7987e4aefe";

export default node;
