/**
 * @generated SignedSource<<b936d08dfd5327d89c23184b05eee7be>>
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
export type ResourceChartPanelAuditLogClusterQuery$variables = {
  c0?: AdminAuditLogFilter | null | undefined;
  c0On: boolean;
  c1?: AdminAuditLogFilter | null | undefined;
  c1On: boolean;
  c2?: AdminAuditLogFilter | null | undefined;
  c2On: boolean;
  c3?: AdminAuditLogFilter | null | undefined;
  c3On: boolean;
  c4?: AdminAuditLogFilter | null | undefined;
  c4On: boolean;
  c5?: AdminAuditLogFilter | null | undefined;
  c5On: boolean;
  c6?: AdminAuditLogFilter | null | undefined;
  c6On: boolean;
  c7?: AdminAuditLogFilter | null | undefined;
  c7On: boolean;
};
export type ResourceChartPanelAuditLogClusterQuery$data = {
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
export type ResourceChartPanelAuditLogClusterQuery = {
  response: ResourceChartPanelAuditLogClusterQuery$data;
  variables: ResourceChartPanelAuditLogClusterQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c0"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c0On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c1"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c1On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c2"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c2On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c3"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c3On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c4"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c4On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c5"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c5On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c6"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c6On"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c7"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "c7On"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v3 = {
  "alias": "c0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c0"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v4 = {
  "alias": "c1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c1"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v5 = {
  "alias": "c2",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c2"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v6 = {
  "alias": "c3",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c3"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v7 = {
  "alias": "c4",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c4"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v8 = {
  "alias": "c5",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c5"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v9 = {
  "alias": "c6",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c6"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
},
v10 = {
  "alias": "c7",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "c7"
    },
    (v1/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "adminAuditLogs",
  "plural": false,
  "selections": (v2/*: any*/),
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceChartPanelAuditLogClusterQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v3/*: any*/),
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
            "field": (v4/*: any*/),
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
            "field": (v5/*: any*/),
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
            "field": (v6/*: any*/),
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
            "field": (v7/*: any*/),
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
            "field": (v8/*: any*/),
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
            "field": (v9/*: any*/),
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
            "field": (v10/*: any*/),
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceChartPanelAuditLogClusterQuery",
    "selections": [
      {
        "condition": "c0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v3/*: any*/)
        ]
      },
      {
        "condition": "c1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v4/*: any*/)
        ]
      },
      {
        "condition": "c2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v5/*: any*/)
        ]
      },
      {
        "condition": "c3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v6/*: any*/)
        ]
      },
      {
        "condition": "c4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v7/*: any*/)
        ]
      },
      {
        "condition": "c5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v8/*: any*/)
        ]
      },
      {
        "condition": "c6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v9/*: any*/)
        ]
      },
      {
        "condition": "c7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v10/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "b15d135861f940819384d9685fc95344",
    "id": null,
    "metadata": {},
    "name": "ResourceChartPanelAuditLogClusterQuery",
    "operationKind": "query",
    "text": "query ResourceChartPanelAuditLogClusterQuery(\n  $c0: AdminAuditLogFilter\n  $c0On: Boolean!\n  $c1: AdminAuditLogFilter\n  $c1On: Boolean!\n  $c2: AdminAuditLogFilter\n  $c2On: Boolean!\n  $c3: AdminAuditLogFilter\n  $c3On: Boolean!\n  $c4: AdminAuditLogFilter\n  $c4On: Boolean!\n  $c5: AdminAuditLogFilter\n  $c5On: Boolean!\n  $c6: AdminAuditLogFilter\n  $c6On: Boolean!\n  $c7: AdminAuditLogFilter\n  $c7On: Boolean!\n) {\n  c0: adminAuditLogs(filter: $c0, limit: 1) @include(if: $c0On) {\n    totalCount\n  }\n  c1: adminAuditLogs(filter: $c1, limit: 1) @include(if: $c1On) {\n    totalCount\n  }\n  c2: adminAuditLogs(filter: $c2, limit: 1) @include(if: $c2On) {\n    totalCount\n  }\n  c3: adminAuditLogs(filter: $c3, limit: 1) @include(if: $c3On) {\n    totalCount\n  }\n  c4: adminAuditLogs(filter: $c4, limit: 1) @include(if: $c4On) {\n    totalCount\n  }\n  c5: adminAuditLogs(filter: $c5, limit: 1) @include(if: $c5On) {\n    totalCount\n  }\n  c6: adminAuditLogs(filter: $c6, limit: 1) @include(if: $c6On) {\n    totalCount\n  }\n  c7: adminAuditLogs(filter: $c7, limit: 1) @include(if: $c7On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "6aefea419218f87f36eee52d43c139d3";

export default node;
