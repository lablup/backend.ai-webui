/**
 * @generated SignedSource<<313011a931ea027f510b7d2eb62b7316>>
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
export type ResourceChartPanelAuditLogTypeCountsQuery$variables = {
  k0?: ScopedAuditLogFilter | null | undefined;
  k0On: boolean;
  k1?: ScopedAuditLogFilter | null | undefined;
  k10?: ScopedAuditLogFilter | null | undefined;
  k10On: boolean;
  k11?: ScopedAuditLogFilter | null | undefined;
  k11On: boolean;
  k12?: ScopedAuditLogFilter | null | undefined;
  k12On: boolean;
  k13?: ScopedAuditLogFilter | null | undefined;
  k13On: boolean;
  k14?: ScopedAuditLogFilter | null | undefined;
  k14On: boolean;
  k15?: ScopedAuditLogFilter | null | undefined;
  k15On: boolean;
  k1On: boolean;
  k2?: ScopedAuditLogFilter | null | undefined;
  k2On: boolean;
  k3?: ScopedAuditLogFilter | null | undefined;
  k3On: boolean;
  k4?: ScopedAuditLogFilter | null | undefined;
  k4On: boolean;
  k5?: ScopedAuditLogFilter | null | undefined;
  k5On: boolean;
  k6?: ScopedAuditLogFilter | null | undefined;
  k6On: boolean;
  k7?: ScopedAuditLogFilter | null | undefined;
  k7On: boolean;
  k8?: ScopedAuditLogFilter | null | undefined;
  k8On: boolean;
  k9?: ScopedAuditLogFilter | null | undefined;
  k9On: boolean;
  target: AuditLogTargetInput;
};
export type ResourceChartPanelAuditLogTypeCountsQuery$data = {
  readonly k0?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k1?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k10?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k11?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k12?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k13?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k14?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k15?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k2?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k3?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k4?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k5?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k6?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k7?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k8?: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly k9?: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type ResourceChartPanelAuditLogTypeCountsQuery = {
  response: ResourceChartPanelAuditLogTypeCountsQuery$data;
  variables: ResourceChartPanelAuditLogTypeCountsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k0"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k0On"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k1"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k10"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k10On"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k11"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k11On"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k12"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k12On"
},
v9 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k13"
},
v10 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k13On"
},
v11 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k14"
},
v12 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k14On"
},
v13 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k15"
},
v14 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k15On"
},
v15 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k1On"
},
v16 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k2"
},
v17 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k2On"
},
v18 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k3"
},
v19 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k3On"
},
v20 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k4"
},
v21 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k4On"
},
v22 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k5"
},
v23 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k5On"
},
v24 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k6"
},
v25 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k6On"
},
v26 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k7"
},
v27 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k7On"
},
v28 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k8"
},
v29 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k8On"
},
v30 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k9"
},
v31 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "k9On"
},
v32 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "target"
},
v33 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v34 = {
  "kind": "Variable",
  "name": "target",
  "variableName": "target"
},
v35 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v36 = {
  "alias": "k0",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k0"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v37 = {
  "alias": "k1",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k1"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v38 = {
  "alias": "k2",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k2"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v39 = {
  "alias": "k3",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k3"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v40 = {
  "alias": "k4",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k4"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v41 = {
  "alias": "k5",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k5"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v42 = {
  "alias": "k6",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k6"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v43 = {
  "alias": "k7",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k7"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v44 = {
  "alias": "k8",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k8"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v45 = {
  "alias": "k9",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k9"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v46 = {
  "alias": "k10",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k10"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v47 = {
  "alias": "k11",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k11"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v48 = {
  "alias": "k12",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k12"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v49 = {
  "alias": "k13",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k13"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v50 = {
  "alias": "k14",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k14"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
  "storageKey": null
},
v51 = {
  "alias": "k15",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "k15"
    },
    (v33/*: any*/),
    (v34/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v35/*: any*/),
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
      (v16/*: any*/),
      (v17/*: any*/),
      (v18/*: any*/),
      (v19/*: any*/),
      (v20/*: any*/),
      (v21/*: any*/),
      (v22/*: any*/),
      (v23/*: any*/),
      (v24/*: any*/),
      (v25/*: any*/),
      (v26/*: any*/),
      (v27/*: any*/),
      (v28/*: any*/),
      (v29/*: any*/),
      (v30/*: any*/),
      (v31/*: any*/),
      (v32/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceChartPanelAuditLogTypeCountsQuery",
    "selections": [
      {
        "condition": "k0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v36/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v37/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v38/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v39/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v40/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v41/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v42/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v43/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k8On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v44/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k9On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v45/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k10On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v46/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k11On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v47/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k12On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v48/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k13On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v49/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k14On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v50/*: any*/),
            "to": "RESULT"
          }
        ]
      },
      {
        "condition": "k15On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": (v51/*: any*/),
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
      (v32/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v15/*: any*/),
      (v16/*: any*/),
      (v17/*: any*/),
      (v18/*: any*/),
      (v19/*: any*/),
      (v20/*: any*/),
      (v21/*: any*/),
      (v22/*: any*/),
      (v23/*: any*/),
      (v24/*: any*/),
      (v25/*: any*/),
      (v26/*: any*/),
      (v27/*: any*/),
      (v28/*: any*/),
      (v29/*: any*/),
      (v30/*: any*/),
      (v31/*: any*/),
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
      (v14/*: any*/)
    ],
    "kind": "Operation",
    "name": "ResourceChartPanelAuditLogTypeCountsQuery",
    "selections": [
      {
        "condition": "k0On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v36/*: any*/)
        ]
      },
      {
        "condition": "k1On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v37/*: any*/)
        ]
      },
      {
        "condition": "k2On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v38/*: any*/)
        ]
      },
      {
        "condition": "k3On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v39/*: any*/)
        ]
      },
      {
        "condition": "k4On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v40/*: any*/)
        ]
      },
      {
        "condition": "k5On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v41/*: any*/)
        ]
      },
      {
        "condition": "k6On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v42/*: any*/)
        ]
      },
      {
        "condition": "k7On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v43/*: any*/)
        ]
      },
      {
        "condition": "k8On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v44/*: any*/)
        ]
      },
      {
        "condition": "k9On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v45/*: any*/)
        ]
      },
      {
        "condition": "k10On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v46/*: any*/)
        ]
      },
      {
        "condition": "k11On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v47/*: any*/)
        ]
      },
      {
        "condition": "k12On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v48/*: any*/)
        ]
      },
      {
        "condition": "k13On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v49/*: any*/)
        ]
      },
      {
        "condition": "k14On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v50/*: any*/)
        ]
      },
      {
        "condition": "k15On",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          (v51/*: any*/)
        ]
      }
    ]
  },
  "params": {
    "cacheID": "713697f09d32b9be91025be6be8d4963",
    "id": null,
    "metadata": {},
    "name": "ResourceChartPanelAuditLogTypeCountsQuery",
    "operationKind": "query",
    "text": "query ResourceChartPanelAuditLogTypeCountsQuery(\n  $target: AuditLogTargetInput!\n  $k0: ScopedAuditLogFilter\n  $k0On: Boolean!\n  $k1: ScopedAuditLogFilter\n  $k1On: Boolean!\n  $k2: ScopedAuditLogFilter\n  $k2On: Boolean!\n  $k3: ScopedAuditLogFilter\n  $k3On: Boolean!\n  $k4: ScopedAuditLogFilter\n  $k4On: Boolean!\n  $k5: ScopedAuditLogFilter\n  $k5On: Boolean!\n  $k6: ScopedAuditLogFilter\n  $k6On: Boolean!\n  $k7: ScopedAuditLogFilter\n  $k7On: Boolean!\n  $k8: ScopedAuditLogFilter\n  $k8On: Boolean!\n  $k9: ScopedAuditLogFilter\n  $k9On: Boolean!\n  $k10: ScopedAuditLogFilter\n  $k10On: Boolean!\n  $k11: ScopedAuditLogFilter\n  $k11On: Boolean!\n  $k12: ScopedAuditLogFilter\n  $k12On: Boolean!\n  $k13: ScopedAuditLogFilter\n  $k13On: Boolean!\n  $k14: ScopedAuditLogFilter\n  $k14On: Boolean!\n  $k15: ScopedAuditLogFilter\n  $k15On: Boolean!\n) {\n  k0: scopedAuditLogs(target: $target, filter: $k0, limit: 1) @include(if: $k0On) {\n    totalCount\n  }\n  k1: scopedAuditLogs(target: $target, filter: $k1, limit: 1) @include(if: $k1On) {\n    totalCount\n  }\n  k2: scopedAuditLogs(target: $target, filter: $k2, limit: 1) @include(if: $k2On) {\n    totalCount\n  }\n  k3: scopedAuditLogs(target: $target, filter: $k3, limit: 1) @include(if: $k3On) {\n    totalCount\n  }\n  k4: scopedAuditLogs(target: $target, filter: $k4, limit: 1) @include(if: $k4On) {\n    totalCount\n  }\n  k5: scopedAuditLogs(target: $target, filter: $k5, limit: 1) @include(if: $k5On) {\n    totalCount\n  }\n  k6: scopedAuditLogs(target: $target, filter: $k6, limit: 1) @include(if: $k6On) {\n    totalCount\n  }\n  k7: scopedAuditLogs(target: $target, filter: $k7, limit: 1) @include(if: $k7On) {\n    totalCount\n  }\n  k8: scopedAuditLogs(target: $target, filter: $k8, limit: 1) @include(if: $k8On) {\n    totalCount\n  }\n  k9: scopedAuditLogs(target: $target, filter: $k9, limit: 1) @include(if: $k9On) {\n    totalCount\n  }\n  k10: scopedAuditLogs(target: $target, filter: $k10, limit: 1) @include(if: $k10On) {\n    totalCount\n  }\n  k11: scopedAuditLogs(target: $target, filter: $k11, limit: 1) @include(if: $k11On) {\n    totalCount\n  }\n  k12: scopedAuditLogs(target: $target, filter: $k12, limit: 1) @include(if: $k12On) {\n    totalCount\n  }\n  k13: scopedAuditLogs(target: $target, filter: $k13, limit: 1) @include(if: $k13On) {\n    totalCount\n  }\n  k14: scopedAuditLogs(target: $target, filter: $k14, limit: 1) @include(if: $k14On) {\n    totalCount\n  }\n  k15: scopedAuditLogs(target: $target, filter: $k15, limit: 1) @include(if: $k15On) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "f07d84e733a2fed3a7b44e59e1b65771";

export default node;
