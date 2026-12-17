/**
 * @generated SignedSource<<a913ba703c752e17ece8f925d8f3288b>>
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
export type ResourceChartPanelAuditLogQuery$variables = {
  c0?: ScopedAuditLogFilter | null | undefined;
  c0On: boolean;
  c1?: ScopedAuditLogFilter | null | undefined;
  c1On: boolean;
  c2?: ScopedAuditLogFilter | null | undefined;
  c2On: boolean;
  c3?: ScopedAuditLogFilter | null | undefined;
  c3On: boolean;
  c4?: ScopedAuditLogFilter | null | undefined;
  c4On: boolean;
  c5?: ScopedAuditLogFilter | null | undefined;
  c5On: boolean;
  c6?: ScopedAuditLogFilter | null | undefined;
  c6On: boolean;
  c7?: ScopedAuditLogFilter | null | undefined;
  c7On: boolean;
  target: AuditLogTargetInput;
};
export type ResourceChartPanelAuditLogQuery$data = {
  readonly c0?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c1?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c2?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c3?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c4?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c5?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c6?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly c7?: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type ResourceChartPanelAuditLogQuery = {
  response: ResourceChartPanelAuditLogQuery$data;
  variables: ResourceChartPanelAuditLogQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c0"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c0On"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c1"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c1On"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c2"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c2On"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c3"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c3On"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c4"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c4On"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c5"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c5On"
},
v12 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c6"
},
v13 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c6On"
},
v14 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c7"
},
v15 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "c7On"
},
v16 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "target"
},
v17 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v18 = {
  "kind": "Variable",
  "name": "target",
  "variableName": "target"
},
v19 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v20 = {
  "alias": "c0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c0"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v21 = {
  "alias": "c1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c1"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v22 = {
  "alias": "c2",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c2"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v23 = {
  "alias": "c3",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c3"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v24 = {
  "alias": "c4",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c4"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v25 = {
  "alias": "c5",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c5"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v26 = {
  "alias": "c6",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c6"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
  "storageKey": null
},
v27 = {
  "alias": "c7",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c7"
    },
    (v17/*: any*/),
    (v18/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v19/*: any*/),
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
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/),
      (v16/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceChartPanelAuditLogQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v20/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v21/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v22/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v23/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v24/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v25/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v26/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "c7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v27/*: any*/),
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
      (v16/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/),
      (v7/*: any*/),
      (v8/*: any*/),
      (v9/*: any*/),
      (v10/*: any*/),
      (v11/*: any*/),
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/)
    ],
    "kind": "Operation",
    "name": "ResourceChartPanelAuditLogQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v20/*: any*/)
        ]
      },
      {
        "condition": "c1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v21/*: any*/)
        ]
      },
      {
        "condition": "c2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v22/*: any*/)
        ]
      },
      {
        "condition": "c3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v23/*: any*/)
        ]
      },
      {
        "condition": "c4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v24/*: any*/)
        ]
      },
      {
        "condition": "c5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v25/*: any*/)
        ]
      },
      {
        "condition": "c6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v26/*: any*/)
        ]
      },
      {
        "condition": "c7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v27/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "4a8bbb9fc29da622dcefb86b2df62bfb",
    "id": null,
    "metadata": {},
    "name": "ResourceChartPanelAuditLogQuery",
    "operationKind": "query",
    "text": "query ResourceChartPanelAuditLogQuery(\n  $target: AuditLogTargetInput!\n  $c0: ScopedAuditLogFilter\n  $c0On: Boolean!\n  $c1: ScopedAuditLogFilter\n  $c1On: Boolean!\n  $c2: ScopedAuditLogFilter\n  $c2On: Boolean!\n  $c3: ScopedAuditLogFilter\n  $c3On: Boolean!\n  $c4: ScopedAuditLogFilter\n  $c4On: Boolean!\n  $c5: ScopedAuditLogFilter\n  $c5On: Boolean!\n  $c6: ScopedAuditLogFilter\n  $c6On: Boolean!\n  $c7: ScopedAuditLogFilter\n  $c7On: Boolean!\n) {\n  c0: scopedAuditLogs(target: $target, filter: $c0, limit: 1) @include(if: $c0On) {\n    totalCount\n  }\n  c1: scopedAuditLogs(target: $target, filter: $c1, limit: 1) @include(if: $c1On) {\n    totalCount\n  }\n  c2: scopedAuditLogs(target: $target, filter: $c2, limit: 1) @include(if: $c2On) {\n    totalCount\n  }\n  c3: scopedAuditLogs(target: $target, filter: $c3, limit: 1) @include(if: $c3On) {\n    totalCount\n  }\n  c4: scopedAuditLogs(target: $target, filter: $c4, limit: 1) @include(if: $c4On) {\n    totalCount\n  }\n  c5: scopedAuditLogs(target: $target, filter: $c5, limit: 1) @include(if: $c5On) {\n    totalCount\n  }\n  c6: scopedAuditLogs(target: $target, filter: $c6, limit: 1) @include(if: $c6On) {\n    totalCount\n  }\n  c7: scopedAuditLogs(target: $target, filter: $c7, limit: 1) @include(if: $c7On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "ae62361a76bbcc1bdfd3a52e62852b38";

export default node;
