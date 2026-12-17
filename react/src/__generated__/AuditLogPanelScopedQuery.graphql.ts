/**
 * @generated SignedSource<<1428a6aec0b5551bf078b5397ecb1dda>>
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
export type AuditLogTargetInput = {
  entity?: AuditLogEntityTargetInput | null | undefined;
  triggeredByUserId?: string | null | undefined;
};
export type AuditLogEntityTargetInput = {
  id: string;
  type: string;
};
export type ScopedAuditLogFilter = {
  AND?: ReadonlyArray<ScopedAuditLogFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedAuditLogFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedAuditLogFilter> | null | undefined;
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
export type AuditLogPanelScopedQuery$variables = {
  live0On: boolean;
  live1On: boolean;
  liveF0?: ScopedAuditLogFilter | null | undefined;
  liveF1?: ScopedAuditLogFilter | null | undefined;
  liveS0?: ScopedAuditLogFilter | null | undefined;
  liveS1?: ScopedAuditLogFilter | null | undefined;
  previousFailure?: ScopedAuditLogFilter | null | undefined;
  previousOn: boolean;
  previousSuccess?: ScopedAuditLogFilter | null | undefined;
  target: AuditLogTargetInput;
};
export type AuditLogPanelScopedQuery$data = {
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
export type AuditLogPanelScopedQuery = {
  response: AuditLogPanelScopedQuery$data;
  variables: AuditLogPanelScopedQuery$variables;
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
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "target"
},
v10 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v11 = {
  "kind": "Variable",
  "name": "target",
  "variableName": "target"
},
v12 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v13 = {
  "alias": "previousSuccess",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "previousSuccess"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v14 = {
  "alias": "previousFailure",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "previousFailure"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v15 = {
  "alias": "liveS0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveS0"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v16 = {
  "alias": "liveF0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveF0"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v17 = {
  "alias": "liveS1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveS1"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
  "storageKey": null
},
v18 = {
  "alias": "liveF1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "liveF1"
    },
    (v10/*: any*/),
    (v11/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v12/*: any*/),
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
      (v8/*: any*/),
      (v9/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AuditLogPanelScopedQuery",
    "selections": [
      {
        "condition": "previousOn",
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
        "condition": "live0On",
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
      },
      {
        "condition": "live1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v17/*: any*/),
            "to": "RESULT"
          },
          {
            "kind": "CatchField",
            "field": (v18/*: any*/),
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
      (v9/*: any*/),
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
    "name": "AuditLogPanelScopedQuery",
    "selections": [
      {
        "condition": "previousOn",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v13/*: any*/),
          (v14/*: any*/)
        ]
      },
      {
        "condition": "live0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v15/*: any*/),
          (v16/*: any*/)
        ]
      },
      {
        "condition": "live1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v17/*: any*/),
          (v18/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "4d5dc6021c8e16374bf0861b046a9828",
    "id": null,
    "metadata": {},
    "name": "AuditLogPanelScopedQuery",
    "operationKind": "query",
    "text": "query AuditLogPanelScopedQuery(\n  $target: AuditLogTargetInput!\n  $previousSuccess: ScopedAuditLogFilter\n  $previousFailure: ScopedAuditLogFilter\n  $previousOn: Boolean!\n  $liveS0: ScopedAuditLogFilter\n  $liveF0: ScopedAuditLogFilter\n  $live0On: Boolean!\n  $liveS1: ScopedAuditLogFilter\n  $liveF1: ScopedAuditLogFilter\n  $live1On: Boolean!\n) {\n  previousSuccess: scopedAuditLogs(target: $target, filter: $previousSuccess, limit: 1) @include(if: $previousOn) {\n    totalCount\n  }\n  previousFailure: scopedAuditLogs(target: $target, filter: $previousFailure, limit: 1) @include(if: $previousOn) {\n    totalCount\n  }\n  liveS0: scopedAuditLogs(target: $target, filter: $liveS0, limit: 1) @include(if: $live0On) {\n    totalCount\n  }\n  liveF0: scopedAuditLogs(target: $target, filter: $liveF0, limit: 1) @include(if: $live0On) {\n    totalCount\n  }\n  liveS1: scopedAuditLogs(target: $target, filter: $liveS1, limit: 1) @include(if: $live1On) {\n    totalCount\n  }\n  liveF1: scopedAuditLogs(target: $target, filter: $liveF1, limit: 1) @include(if: $live1On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "1bf22fe07e8d49c1988c5893b4f4df5d";

export default node;
