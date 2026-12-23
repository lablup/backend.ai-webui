/**
 * @generated SignedSource<<14d690f0c70bdbed357ebeeadfb8713d>>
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
export type ModelDeploymentAuditLogQuery$variables = {
  filter: ScopedAuditLogFilter;
  limit: number;
  modelFilter: ScopedAuditLogFilter;
  modelTarget: AuditLogTargetInput;
  target: AuditLogTargetInput;
};
export type ModelDeploymentAuditLogQuery$data = {
  readonly deploymentLogs: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly triggeredBy: string | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"BAIAuditLogNodesFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly modelDeploymentLogs: {
    readonly items: ReadonlyArray<{
      readonly createdAt: string;
      readonly triggeredBy: string | null | undefined;
      readonly " $fragmentSpreads": FragmentRefs<"BAIAuditLogNodesFragment">;
    }>;
    readonly totalCount: number;
  };
};
export type ModelDeploymentAuditLogQuery = {
  response: ModelDeploymentAuditLogQuery$data;
  variables: ModelDeploymentAuditLogQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "filter"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "modelFilter"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "modelTarget"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "target"
},
v5 = {
  "kind": "Variable",
  "name": "limit",
  "variableName": "limit"
},
v6 = {
  "kind": "Literal",
  "name": "offset",
  "value": 0
},
v7 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "filter"
  },
  (v5/*: any*/),
  (v6/*: any*/),
  {
    "kind": "Variable",
    "name": "target",
    "variableName": "target"
  }
],
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "createdAt",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "triggeredBy",
  "storageKey": null
},
v11 = [
  (v8/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "AuditLog",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v9/*: any*/),
      (v10/*: any*/),
      {
        "args": null,
        "kind": "FragmentSpread",
        "name": "BAIAuditLogNodesFragment"
      }
    ],
    "storageKey": null
  }
],
v12 = [
  {
    "kind": "Variable",
    "name": "filter",
    "variableName": "modelFilter"
  },
  (v5/*: any*/),
  (v6/*: any*/),
  {
    "kind": "Variable",
    "name": "target",
    "variableName": "modelTarget"
  }
],
v13 = [
  (v8/*: any*/),
  {
    "alias": null,
    "args": null,
    "concreteType": "AuditLog",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v9/*: any*/),
      (v10/*: any*/),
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
        "name": "actionName",
        "storageKey": null
      },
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
        "name": "status",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "description",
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
        "name": "requestId",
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
        "name": "entityType",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "entityId",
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
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ModelDeploymentAuditLogQuery",
    "selections": [
      {
        "alias": "deploymentLogs",
        "args": (v7/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "scopedAuditLogs",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "modelDeploymentLogs",
        "args": (v12/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "scopedAuditLogs",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v4/*: any*/),
      (v3/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "ModelDeploymentAuditLogQuery",
    "selections": [
      {
        "alias": "deploymentLogs",
        "args": (v7/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "scopedAuditLogs",
        "plural": false,
        "selections": (v13/*: any*/),
        "storageKey": null
      },
      {
        "alias": "modelDeploymentLogs",
        "args": (v12/*: any*/),
        "concreteType": "AuditLogPage",
        "kind": "LinkedField",
        "name": "scopedAuditLogs",
        "plural": false,
        "selections": (v13/*: any*/),
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "434f59a0886920ae54b132c6857f3d12",
    "id": null,
    "metadata": {},
    "name": "ModelDeploymentAuditLogQuery",
    "operationKind": "query",
    "text": "query ModelDeploymentAuditLogQuery(\n  $target: AuditLogTargetInput!\n  $modelTarget: AuditLogTargetInput!\n  $filter: ScopedAuditLogFilter!\n  $modelFilter: ScopedAuditLogFilter!\n  $limit: Int!\n) {\n  deploymentLogs: scopedAuditLogs(target: $target, filter: $filter, limit: $limit, offset: 0) {\n    totalCount\n    items {\n      createdAt\n      triggeredBy\n      ...BAIAuditLogNodesFragment\n    }\n  }\n  modelDeploymentLogs: scopedAuditLogs(target: $modelTarget, filter: $modelFilter, limit: $limit, offset: 0) {\n    totalCount\n    items {\n      createdAt\n      triggeredBy\n      ...BAIAuditLogNodesFragment\n    }\n  }\n}\n\nfragment BAIAuditLogNodesFragment on AuditLog {\n  id\n  createdAt\n  actionName\n  operation\n  status\n  description\n  durationMs\n  requestId\n  actionId\n  entityType\n  entityId\n  triggeredBy\n  clientIp\n}\n"
  }
};
})();

(node as any).hash = "19f097ac11230c126e8178cab1a09bda";

export default node;
