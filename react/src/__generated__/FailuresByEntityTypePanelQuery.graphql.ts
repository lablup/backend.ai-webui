/**
 * @generated SignedSource<<e074123ab0d8b07ef1ab6ce0d32eb0a5>>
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
export type FailuresByEntityTypePanelQuery$variables = {
  artifactRegistry: ScopedAuditLogFilter;
  deployment: ScopedAuditLogFilter;
  other: ScopedAuditLogFilter;
  project: ScopedAuditLogFilter;
  resourceGroup: ScopedAuditLogFilter;
  session: ScopedAuditLogFilter;
  target: AuditLogTargetInput;
  user: ScopedAuditLogFilter;
  vfolder: ScopedAuditLogFilter;
};
export type FailuresByEntityTypePanelQuery$data = {
  readonly artifactRegistry: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly deployment: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly other: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly project: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly resourceGroup: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly session: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly user: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly vfolder: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type FailuresByEntityTypePanelQuery = {
  response: FailuresByEntityTypePanelQuery$data;
  variables: FailuresByEntityTypePanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "artifactRegistry"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "deployment"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "other"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "project"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "resourceGroup"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "session"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "target"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "user"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolder"
},
v9 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v10 = {
  "kind": "Variable",
  "name": "target",
  "variableName": "target"
},
v11 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v12 = {
  "alias": "session",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "session"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v13 = {
  "alias": "vfolder",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "vfolder"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v14 = {
  "alias": "deployment",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "deployment"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v15 = {
  "alias": "user",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "user"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v16 = {
  "alias": "project",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "project"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v17 = {
  "alias": "resourceGroup",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "resourceGroup"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v18 = {
  "alias": "artifactRegistry",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "artifactRegistry"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v19 = {
  "alias": "other",
  "args": [
    {
      "kind": "Variable",
      "name": "filter",
      "variableName": "other"
    },
    (v9/*: any*/),
    (v10/*: any*/)
  ],
  "concreteType": "AuditLogPage",
  "kind": "LinkedField",
  "name": "scopedAuditLogs",
  "plural": false,
  "selections": (v11/*: any*/),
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
    "name": "FailuresByEntityTypePanelQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v12/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v13/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v14/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v15/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v16/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v17/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v18/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v19/*: any*/),
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v6/*: any*/),
      (v5/*: any*/),
      (v8/*: any*/),
      (v1/*: any*/),
      (v7/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "FailuresByEntityTypePanelQuery",
    "selections": [
      (v12/*: any*/),
      (v13/*: any*/),
      (v14/*: any*/),
      (v15/*: any*/),
      (v16/*: any*/),
      (v17/*: any*/),
      (v18/*: any*/),
      (v19/*: any*/)
    ]
  },
  "params": {
    "cacheID": "4516205f05ead5f0b3d162f307cbe490",
    "id": null,
    "metadata": {},
    "name": "FailuresByEntityTypePanelQuery",
    "operationKind": "query",
    "text": "query FailuresByEntityTypePanelQuery(\n  $target: AuditLogTargetInput!\n  $session: ScopedAuditLogFilter!\n  $vfolder: ScopedAuditLogFilter!\n  $deployment: ScopedAuditLogFilter!\n  $user: ScopedAuditLogFilter!\n  $project: ScopedAuditLogFilter!\n  $resourceGroup: ScopedAuditLogFilter!\n  $artifactRegistry: ScopedAuditLogFilter!\n  $other: ScopedAuditLogFilter!\n) {\n  session: scopedAuditLogs(target: $target, filter: $session, limit: 1) {\n    totalCount\n  }\n  vfolder: scopedAuditLogs(target: $target, filter: $vfolder, limit: 1) {\n    totalCount\n  }\n  deployment: scopedAuditLogs(target: $target, filter: $deployment, limit: 1) {\n    totalCount\n  }\n  user: scopedAuditLogs(target: $target, filter: $user, limit: 1) {\n    totalCount\n  }\n  project: scopedAuditLogs(target: $target, filter: $project, limit: 1) {\n    totalCount\n  }\n  resourceGroup: scopedAuditLogs(target: $target, filter: $resourceGroup, limit: 1) {\n    totalCount\n  }\n  artifactRegistry: scopedAuditLogs(target: $target, filter: $artifactRegistry, limit: 1) {\n    totalCount\n  }\n  other: scopedAuditLogs(target: $target, filter: $other, limit: 1) {\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "eb27f1edc36191559c97a1c9abe03026";

export default node;
