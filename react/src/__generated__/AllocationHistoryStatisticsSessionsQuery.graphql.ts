/**
 * @generated SignedSource<<dfcd07e2771934ece3487d8e069fa9f5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ResourceSlotKind = "BYTES" | "COUNT" | "UNIFIED" | "UNIQUE" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionNetworkType = "HOST" | "PERSISTENT" | "VOLATILE" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type SessionScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedSessionFilter = {
  AND?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedSessionFilter> | null | undefined;
  batchTimeoutSec?: IntFilter | null | undefined;
  clusterSize?: IntFilter | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  desiredState?: SessionDesiredStateEnumFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  isPreemptible?: boolean | null | undefined;
  kernelGroupEnviron?: KernelGroupEnvironRelationFilter | null | undefined;
  kernelGroupResourceSlots?: KernelGroupResourceSlotRelationFilter | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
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
export type DateTimeFilter = {
  after?: string | null | undefined;
  before?: string | null | undefined;
  equals?: string | null | undefined;
  notEquals?: string | null | undefined;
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
export type KernelGroupEnvironRelationFilter = {
  every?: KernelGroupEnvironFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: KernelGroupEnvironFilter | null | undefined;
  some?: KernelGroupEnvironFilter | null | undefined;
};
export type KernelGroupEnvironFilter = {
  fieldId?: UUIDFilter | null | undefined;
  key?: StringFilter | null | undefined;
};
export type KernelGroupResourceSlotRelationFilter = {
  every?: KernelGroupResourceSlotFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: KernelGroupResourceSlotFilter | null | undefined;
  some?: KernelGroupResourceSlotFilter | null | undefined;
};
export type KernelGroupResourceSlotFilter = {
  fieldId?: UUIDFilter | null | undefined;
  quantity?: DecimalFilter | null | undefined;
  slotName?: StringFilter | null | undefined;
};
export type DecimalFilter = {
  equals?: string | null | undefined;
  greaterThan?: string | null | undefined;
  greaterThanOrEqual?: string | null | undefined;
  lessThan?: string | null | undefined;
  lessThanOrEqual?: string | null | undefined;
  notEquals?: string | null | undefined;
};
export type AllocationHistoryStatisticsSessionsQuery$variables = {
  d0?: ScopedSessionFilter | null | undefined;
  d1?: ScopedSessionFilter | null | undefined;
  d2?: ScopedSessionFilter | null | undefined;
  d3?: ScopedSessionFilter | null | undefined;
  d4?: ScopedSessionFilter | null | undefined;
  d5?: ScopedSessionFilter | null | undefined;
  d6?: ScopedSessionFilter | null | undefined;
  hasScope: boolean;
  scope: SessionScope;
};
export type AllocationHistoryStatisticsSessionsQuery$data = {
  readonly c0?: {
    readonly totalCount: number;
  };
  readonly c1?: {
    readonly totalCount: number;
  };
  readonly c2?: {
    readonly totalCount: number;
  };
  readonly c3?: {
    readonly totalCount: number;
  };
  readonly c4?: {
    readonly totalCount: number;
  };
  readonly c5?: {
    readonly totalCount: number;
  };
  readonly c6?: {
    readonly totalCount: number;
  };
  readonly publicResourceSlotTypes: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly slotName: string;
      readonly slotType: ResourceSlotKind;
    }>;
  };
};
export type AllocationHistoryStatisticsSessionsQuery = {
  response: AllocationHistoryStatisticsSessionsQuery$data;
  variables: AllocationHistoryStatisticsSessionsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d0"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d1"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d2"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d3"
},
v4 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d4"
},
v5 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d5"
},
v6 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "d6"
},
v7 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasScope"
},
v8 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v9 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v10 = {
  "kind": "Variable",
  "name": "scope",
  "variableName": "scope"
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
v12 = [
  {
    "condition": "hasScope",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": "c0",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d0"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c1",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d1"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c2",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d2"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c3",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d3"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c4",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d4"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c5",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d5"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      },
      {
        "alias": "c6",
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "d6"
          },
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "concreteType": "SessionPage",
        "kind": "LinkedField",
        "name": "scopedSessions",
        "plural": false,
        "selections": (v11/*: any*/),
        "storageKey": null
      }
    ]
  },
  {
    "alias": null,
    "args": [
      {
        "kind": "Literal",
        "name": "limit",
        "value": 100
      }
    ],
    "concreteType": "ResourceSlotTypePage",
    "kind": "LinkedField",
    "name": "publicResourceSlotTypes",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "ResourceSlotType",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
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
            "name": "slotName",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "slotType",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": "publicResourceSlotTypes(limit:100)"
  }
];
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
    "name": "AllocationHistoryStatisticsSessionsQuery",
    "selections": (v12/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v8/*: any*/),
      (v7/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/),
      (v4/*: any*/),
      (v5/*: any*/),
      (v6/*: any*/)
    ],
    "kind": "Operation",
    "name": "AllocationHistoryStatisticsSessionsQuery",
    "selections": (v12/*: any*/)
  },
  "params": {
    "cacheID": "da9d2d38621c391cc92373be5c8fdcd0",
    "id": null,
    "metadata": {},
    "name": "AllocationHistoryStatisticsSessionsQuery",
    "operationKind": "query",
    "text": "query AllocationHistoryStatisticsSessionsQuery(\n  $scope: SessionScope!\n  $hasScope: Boolean!\n  $d0: ScopedSessionFilter\n  $d1: ScopedSessionFilter\n  $d2: ScopedSessionFilter\n  $d3: ScopedSessionFilter\n  $d4: ScopedSessionFilter\n  $d5: ScopedSessionFilter\n  $d6: ScopedSessionFilter\n) {\n  c0: scopedSessions(scope: $scope, filter: $d0, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c1: scopedSessions(scope: $scope, filter: $d1, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c2: scopedSessions(scope: $scope, filter: $d2, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c3: scopedSessions(scope: $scope, filter: $d3, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c4: scopedSessions(scope: $scope, filter: $d4, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c5: scopedSessions(scope: $scope, filter: $d5, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  c6: scopedSessions(scope: $scope, filter: $d6, limit: 1) @include(if: $hasScope) {\n    totalCount\n  }\n  publicResourceSlotTypes(limit: 100) {\n    items {\n      id\n      slotName\n      slotType\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2dcba2cbee75cd2cd79c7668060f02e6";

export default node;
