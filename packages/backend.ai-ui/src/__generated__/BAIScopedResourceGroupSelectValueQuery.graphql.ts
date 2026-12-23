/**
 * @generated SignedSource<<5071c56258a52bb47d5b0c2f3acd8c42>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionNetworkType = "HOST" | "PERSISTENT" | "VOLATILE" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
export type ResourceGroupScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  userIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedResourceGroupFilter = {
  AND?: ReadonlyArray<ScopedResourceGroupFilter> | null | undefined;
  NOT?: ReadonlyArray<ScopedResourceGroupFilter> | null | undefined;
  OR?: ReadonlyArray<ScopedResourceGroupFilter> | null | undefined;
  createdAt?: DateTimeFilter | null | undefined;
  deployments?: DeploymentRelationFilter | null | undefined;
  description?: StringFilter | null | undefined;
  domains?: DomainResourceGroupRelationFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  isActive?: boolean | null | undefined;
  isDefault?: boolean | null | undefined;
  isPublic?: boolean | null | undefined;
  labels?: EntityLabelRelationFilter | null | undefined;
  name?: StringFilter | null | undefined;
  projects?: ProjectResourceGroupRelationFilter | null | undefined;
  schedulingProfileId?: UUIDFilter | null | undefined;
  sessionProfileId?: UUIDFilter | null | undefined;
  sessions?: SessionRelationFilter | null | undefined;
  users?: UserResourceGroupRelationFilter | null | undefined;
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
export type DomainResourceGroupRelationFilter = {
  every?: DomainResourceGroupFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DomainResourceGroupFilter | null | undefined;
  some?: DomainResourceGroupFilter | null | undefined;
};
export type DomainResourceGroupFilter = {
  domainId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
};
export type ProjectResourceGroupRelationFilter = {
  every?: ProjectResourceGroupFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: ProjectResourceGroupFilter | null | undefined;
  some?: ProjectResourceGroupFilter | null | undefined;
};
export type ProjectResourceGroupFilter = {
  projectId?: UUIDFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
};
export type UserResourceGroupRelationFilter = {
  every?: UserResourceGroupFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: UserResourceGroupFilter | null | undefined;
  some?: UserResourceGroupFilter | null | undefined;
};
export type UserResourceGroupFilter = {
  resourceGroupId?: UUIDFilter | null | undefined;
  userId?: UUIDFilter | null | undefined;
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
export type DeploymentRelationFilter = {
  every?: DeploymentFilter | null | undefined;
  exists?: boolean | null | undefined;
  none?: DeploymentFilter | null | undefined;
  some?: DeploymentFilter | null | undefined;
};
export type DeploymentFilter = {
  createdAt?: DateTimeFilter | null | undefined;
  creatorId?: UUIDFilter | null | undefined;
  desiredReplicaCount?: IntFilter | null | undefined;
  desiredState?: DeploymentDesiredStateEnumFilter | null | undefined;
  domainId?: UUIDFilter | null | undefined;
  entityId?: UUIDFilter | null | undefined;
  managedBy?: DeploymentManagerEnumFilter | null | undefined;
  name?: StringFilter | null | undefined;
  openToPublic?: boolean | null | undefined;
  ownerId?: UUIDFilter | null | undefined;
  projectId?: UUIDFilter | null | undefined;
  replicaCount?: IntFilter | null | undefined;
  resourceGroupId?: UUIDFilter | null | undefined;
  state?: DeploymentStateEnumFilter | null | undefined;
  strategy?: StringFilter | null | undefined;
  tags?: StringFilter | null | undefined;
  terminatedAt?: DateTimeFilter | null | undefined;
  updatedAt?: DateTimeFilter | null | undefined;
  url?: StringFilter | null | undefined;
};
export type DeploymentDesiredStateEnumFilter = {
  equals?: DeploymentDesiredState | null | undefined;
  in?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
  notEquals?: DeploymentDesiredState | null | undefined;
  notIn?: ReadonlyArray<DeploymentDesiredState> | null | undefined;
};
export type DeploymentStateEnumFilter = {
  equals?: DeploymentState | null | undefined;
  in?: ReadonlyArray<DeploymentState> | null | undefined;
  notEquals?: DeploymentState | null | undefined;
  notIn?: ReadonlyArray<DeploymentState> | null | undefined;
};
export type DeploymentManagerEnumFilter = {
  equals?: DeploymentManager | null | undefined;
  in?: ReadonlyArray<DeploymentManager> | null | undefined;
  notEquals?: DeploymentManager | null | undefined;
  notIn?: ReadonlyArray<DeploymentManager> | null | undefined;
};
export type BAIScopedResourceGroupSelectValueQuery$variables = {
  limit: number;
  scope: ResourceGroupScope;
  selectedFilter?: ScopedResourceGroupFilter | null | undefined;
  skipSelected: boolean;
};
export type BAIScopedResourceGroupSelectValueQuery$data = {
  readonly scopedResourceGroups?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIScopedResourceGroupSelectValueQuery = {
  response: BAIScopedResourceGroupSelectValueQuery$data;
  variables: BAIScopedResourceGroupSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scope"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "selectedFilter"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skipSelected"
},
v4 = [
  {
    "condition": "skipSelected",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "kind": "Variable",
            "name": "filter",
            "variableName": "selectedFilter"
          },
          {
            "kind": "Variable",
            "name": "limit",
            "variableName": "limit"
          },
          {
            "kind": "Variable",
            "name": "scope",
            "variableName": "scope"
          }
        ],
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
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
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIScopedResourceGroupSelectValueQuery",
    "selections": (v4/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v2/*: any*/),
      (v0/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "BAIScopedResourceGroupSelectValueQuery",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "23011e5560876eed3787cd22e6f33c08",
    "id": null,
    "metadata": {},
    "name": "BAIScopedResourceGroupSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIScopedResourceGroupSelectValueQuery(\n  $scope: ResourceGroupScope!\n  $selectedFilter: ScopedResourceGroupFilter\n  $limit: Int!\n  $skipSelected: Boolean!\n) {\n  scopedResourceGroups(scope: $scope, filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e35bd9cd5aae0df00870753039af7138";

export default node;
