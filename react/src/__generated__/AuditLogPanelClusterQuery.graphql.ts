/**
 * @generated SignedSource<<9552ed1463ecd390c678cb0269e7aef8>>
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
export type AuditLogPanelClusterQuery$variables = {
  live0On: boolean;
  live1On: boolean;
  liveF0?: AdminAuditLogFilter | null | undefined;
  liveF1?: AdminAuditLogFilter | null | undefined;
  liveS0?: AdminAuditLogFilter | null | undefined;
  liveS1?: AdminAuditLogFilter | null | undefined;
  previousFailure?: AdminAuditLogFilter | null | undefined;
  previousOn: boolean;
  previousSuccess?: AdminAuditLogFilter | null | undefined;
};
export type AuditLogPanelClusterQuery$data = {
  readonly liveF0?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly liveF1?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly liveS0?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly liveS1?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly previousFailure?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly previousSuccess?: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type AuditLogPanelClusterQuery = {
  response: AuditLogPanelClusterQuery$data;
  variables: AuditLogPanelClusterQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "live0On"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "live1On"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "liveF0"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "liveF1"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "liveS0"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "liveS1"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "previousFailure"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "previousOn"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "previousSuccess"
},
v9 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v10 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v11 = {
  "alias": "previousSuccess",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "previousSuccess"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v12 = {
  "alias": "previousFailure",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "previousFailure"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v13 = {
  "alias": "liveS0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveS0"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v14 = {
  "alias": "liveF0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveF0"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v15 = {
  "alias": "liveS1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveS1"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
},
v16 = {
  "alias": "liveF1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveF1"
    },
    (v9/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v10/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AuditLogPanelClusterQuery",
    "selections": [
      {
        "condition": "previousOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v11/*: any*/),
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": (v12/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "live0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v13/*: any*/),
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": (v14/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "live1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v15/*: any*/),
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": (v16/*: any*/),
            "to": "RESULT"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v8/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v4/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v5/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AuditLogPanelClusterQuery",
    "selections": [
      {
        "condition": "previousOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v11/*: any*/),
          (v12/*: any*/)
        ]
      },
      {
        "condition": "live0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v13/*: any*/),
          (v14/*: any*/)
        ]
      },
      {
        "condition": "live1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v15/*: any*/),
          (v16/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "39b8814ff913afa9a7282bbf372750b4",
    "id": null,
    "metadata": {},
    "name": "AuditLogPanelClusterQuery",
    "operationKind": "query",
    "text": "query AuditLogPanelClusterQuery(\n  $previousSuccess: AdminAuditLogFilter\n  $previousFailure: AdminAuditLogFilter\n  $previousOn: Boolean!\n  $liveS0: AdminAuditLogFilter\n  $liveF0: AdminAuditLogFilter\n  $live0On: Boolean!\n  $liveS1: AdminAuditLogFilter\n  $liveF1: AdminAuditLogFilter\n  $live1On: Boolean!\n) {\n  previousSuccess: adminAuditLogs(filter: $previousSuccess, limit: 1) @include(if: $previousOn) {\n    totalCount\n  }\n  previousFailure: adminAuditLogs(filter: $previousFailure, limit: 1) @include(if: $previousOn) {\n    totalCount\n  }\n  liveS0: adminAuditLogs(filter: $liveS0, limit: 1) @include(if: $live0On) {\n    totalCount\n  }\n  liveF0: adminAuditLogs(filter: $liveF0, limit: 1) @include(if: $live0On) {\n    totalCount\n  }\n  liveS1: adminAuditLogs(filter: $liveS1, limit: 1) @include(if: $live1On) {\n    totalCount\n  }\n  liveF1: adminAuditLogs(filter: $liveF1, limit: 1) @include(if: $live1On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "7621497df52ac935d69f9865f56bb0b5";

export default node;
