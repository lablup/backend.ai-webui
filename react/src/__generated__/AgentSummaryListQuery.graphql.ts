/**
 * @generated SignedSource<<b0db74d3b2ed4194cc8f1a90cfd2f5c5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentStatus = "ALIVE" | "LOST" | "RESTARTING" | "TERMINATED" | "%future added value";
export type KernelState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARED" | "PREPARING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionNetworkType = "HOST" | "PERSISTENT" | "VOLATILE" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type AgentScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  resourceGroupIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedAgentFilter = {
  AND?: ReadonlyArray<ScopedAgentFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedAgentFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedAgentFilter> | null | undefined;
  architecture?: StringFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  kernels?: KernelRelationFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  region?: StringFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  schedulable?: boolean | null | undefined;
  sessions?: SessionRelationFilter | null | undefined;
  status?: AgentStatusEnumFilter | null | undefined;
};
export type UUIDFilter = {
  equals?: string | null | undefined;
  in?: ReadonlyArray<string> | null | undefined;
  notEquals?: string | null | undefined;
  notIn?: ReadonlyArray<string> | null | undefined;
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
export type AgentStatusEnumFilter = {
  equals?: AgentStatus | null | undefined;
  in?: ReadonlyArray<AgentStatus> | null | undefined;
  notEquals?: AgentStatus | null | undefined;
  notIn?: ReadonlyArray<AgentStatus> | null | undefined;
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
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type SessionRelationFilter = {
  every?: SessionFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: SessionFilter | null | undefined;
  some?: SessionFilter | null | undefined;
};
export type SessionFilter = {
  batchTimeoutSec?: IntFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  desiredState?: SessionDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  isPreemptible?: boolean | null | undefined;
  name?: StringFilter | null | undefined;
  networkId?: UUIDFilter | null | undefined;
  networkType?: SessionNetworkTypeEnumFilter | null | undefined;
  priority?: IntFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaId?: UUIDFilter | null | undefined;
  requestedStartsAt?: DateTimeFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  result?: SessionResultEnumFilter | null | undefined;
  sessionGroupId?: UUIDFilter | null | undefined;
  sessionType?: SessionTypeEnumFilter | null | undefined;
  startedAt?: DateTimeFilter | null | undefined;
  state?: SessionStateEnumFilter | null | undefined;
  tag?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  tier?: IntFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
};
export type SessionTypeEnumFilter = {
  equals?: SessionType | null | undefined;
  in?: ReadonlyArray<SessionType> | null | undefined;
  notEquals?: SessionType | null | undefined;
  notIn?: ReadonlyArray<SessionType> | null | undefined;
};
export type IntFilter = {
  equals?: number | null | undefined;
  greaterThan?: number | null | undefined;
  greaterThanOrEqual?: number | null | undefined;
  lessThan?: number | null | undefined;
  lessThanOrEqual?: number | null | undefined;
  notEquals?: number | null | undefined;
};
export type SessionStateEnumFilter = {
  equals?: SessionState | null | undefined;
  in?: ReadonlyArray<SessionState> | null | undefined;
  notEquals?: SessionState | null | undefined;
  notIn?: ReadonlyArray<SessionState> | null | undefined;
};
export type SessionDesiredStateEnumFilter = {
  equals?: SessionDesiredState | null | undefined;
  in?: ReadonlyArray<SessionDesiredState> | null | undefined;
  notEquals?: SessionDesiredState | null | undefined;
  notIn?: ReadonlyArray<SessionDesiredState> | null | undefined;
};
export type SessionResultEnumFilter = {
  equals?: SessionResult | null | undefined;
  in?: ReadonlyArray<SessionResult> | null | undefined;
  notEquals?: SessionResult | null | undefined;
  notIn?: ReadonlyArray<SessionResult> | null | undefined;
};
export type SessionNetworkTypeEnumFilter = {
  equals?: SessionNetworkType | null | undefined;
  in?: ReadonlyArray<SessionNetworkType> | null | undefined;
  notEquals?: SessionNetworkType | null | undefined;
  notIn?: ReadonlyArray<SessionNetworkType> | null | undefined;
};
export type KernelRelationFilter = {
  every?: KernelFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: KernelFilter | null | undefined;
  some?: KernelFilter | null | undefined;
};
export type KernelFilter = {
  agentId?: UUIDFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  fieldId?: UUIDFilter | null | undefined;
  kernelGroupId?: UUIDFilter | null | undefined;
  result?: SessionResultEnumFilter | null | undefined;
  sessionId?: UUIDFilter | null | undefined;
  startedAt?: DateTimeFilter | null | undefined;
  state?: KernelStateEnumFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
};
export type KernelStateEnumFilter = {
  equals?: KernelState | null | undefined;
  in?: ReadonlyArray<KernelState> | null | undefined;
  notEquals?: KernelState | null | undefined;
  notIn?: ReadonlyArray<KernelState> | null | undefined;
};
export type AgentOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  firstContactAt?: OrderDirection | null | undefined;
  name?: OrderDirection | null | undefined;
};
export type AgentSummaryListQuery$variables = {
  filter?: ScopedAgentFilter | null | undefined;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<AgentOrderBy> | null | undefined;
  scope: AgentScope;
};
export type AgentSummaryListQuery$data = {
  readonly scopedAgents: {
    readonly items: ReadonlyArray<{
      readonly architecture: string;
      readonly id: string;
      readonly name: string;
      readonly resourceGroup: {
        readonly name: string;
      } | null | undefined;
      readonly resourceGroupId: string;
      readonly resources: ReadonlyArray<{
        readonly capacity: string;
        readonly slotName: string;
        readonly used: string;
      }>;
      readonly schedulable: boolean;
      readonly status: AgentStatus;
    }>;
    readonly totalCount: number;
  };
};
export type AgentSummaryListQuery = {
  response: AgentSummaryListQuery$data;
  variables: AgentSummaryListQuery$variables;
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
  "name": "offset"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "orderBy"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v5 = [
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
  },
  {
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "scope"
  }
],
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "architecture",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "schedulable",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "resourceGroupId",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "capacity",
  "storageKey": null
},
v14 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "used",
  "storageKey": null
},
v15 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
};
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
    "name": "AgentSummaryListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "scopedAgents",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v7/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentResource",
                "kind": "LinkedField",
                "name": "resources",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  (v13/*: any*/),
                  (v14/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v15/*: any*/)
        ],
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
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "AgentSummaryListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v5/*: any*/),
        "concreteType": "AgentPage",
        "kind": "LinkedField",
        "name": "scopedAgents",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Agent",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroup",
                "kind": "LinkedField",
                "name": "resourceGroup",
                "plural": false,
                "selections": [
                  (v7/*: any*/),
                  (v6/*: any*/)
                ],
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "AgentResource",
                "kind": "LinkedField",
                "name": "resources",
                "plural": true,
                "selections": [
                  (v12/*: any*/),
                  (v13/*: any*/),
                  (v14/*: any*/),
                  (v6/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v15/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "77fe47c7e7bb6863de15e2a46003dbed",
    "id": null,
    "metadata": {},
    "name": "AgentSummaryListQuery",
    "operationKind": "query",
    "text": "query AgentSummaryListQuery(\n  $scope: AgentScope!\n  $limit: Int!\n  $offset: Int!\n  $filter: ScopedAgentFilter\n  $orderBy: [AgentOrderBy!]\n) {\n  scopedAgents(scope: $scope, limit: $limit, offset: $offset, filter: $filter, orderBy: $orderBy) {\n    items {\n      id\n      name\n      status\n      architecture\n      schedulable\n      resourceGroupId\n      resourceGroup {\n        name\n        id\n      }\n      resources {\n        slotName\n        capacity\n        used\n        id\n      }\n    }\n    totalCount\n  }\n}\n"
  }
};
})();

(node as any).hash = "e4683be762f4aefa2a1198caa1d86ba4";

export default node;
