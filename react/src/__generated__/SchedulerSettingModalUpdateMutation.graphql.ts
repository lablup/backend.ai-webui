/**
 * @generated SignedSource<<2ddba1d4415188724abf19c58766a7a6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type PreemptionMode = "RESCHEDULE" | "TERMINATE" | "%future added value";
export type PreemptionOrder = "FEWEST_SESSIONS" | "NEWEST" | "OLDEST" | "SMALLEST_RESOURCES" | "%future added value";
export type PreemptionVictimScope = "DOMAIN" | "PROJECT" | "RESOURCE_GROUP" | "USER" | "%future added value";
export type RouteHealthStatus = "DEGRADED" | "HEALTHY" | "NOT_CHECKED" | "UNHEALTHY" | "%future added value";
export type UpdateSchedulingProfileInput = {
  agentSelector?: string | null | undefined;
  agentSelectorSettings?: unknown | null | undefined;
  allowFractionalResourceFragmentation?: boolean | null | undefined;
  cudaShareUnitMemory?: number | null | undefined;
  defaultAgentSelectionPolicy?: AgentSelectionPolicy | null | undefined;
  defaultIsPreemptible?: boolean | null | undefined;
  defaultPriority?: number | null | undefined;
  defaultTier?: number | null | undefined;
  deployment?: SchedulingDeploymentInput | null | undefined;
  fairShare?: SchedulingFairShareInput | null | undefined;
  handlerOptions?: unknown | null | undefined;
  name?: string | null | undefined;
  pendingTimeoutSeconds?: number | null | undefined;
  preemption?: SchedulingPreemptionInput | null | undefined;
  scheduler?: string | null | undefined;
  schedulerSettings?: unknown | null | undefined;
};
export type SchedulingPreemptionInput = {
  enabled?: boolean | null | undefined;
  minRuntimeSeconds?: number | null | undefined;
  mode?: PreemptionMode | null | undefined;
  order?: PreemptionOrder | null | undefined;
  victimScope?: PreemptionVictimScope | null | undefined;
};
export type SchedulingFairShareInput = {
  defaultWeight?: string | null | undefined;
  halfLifeDays?: number | null | undefined;
  lookbackDays?: number | null | undefined;
};
export type SchedulingDeploymentInput = {
  defaultAgentSelectionPolicy?: AgentSelectionPolicy | null | undefined;
  defaultDeployingTimeoutSeconds?: number | null | undefined;
  routeCleanupTargetStatuses?: ReadonlyArray<RouteHealthStatus> | null | undefined;
};
export type SchedulerSettingModalUpdateMutation$variables = {
  id: string;
  input: UpdateSchedulingProfileInput;
};
export type SchedulerSettingModalUpdateMutation$data = {
  readonly updateSchedulingProfile: {
    readonly entityId: string;
    readonly id: string;
    readonly schedulerSettings: unknown;
    readonly updatedAt: string;
  };
};
export type SchedulerSettingModalUpdateMutation = {
  response: SchedulerSettingModalUpdateMutation$data;
  variables: SchedulerSettingModalUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "SchedulingProfile",
    "kind": "LinkedField",
    "name": "updateSchedulingProfile",
    "plural": false,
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
        "name": "schedulerSettings",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulerSettingModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulerSettingModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "16c7ccc30af1336b3774eca70fa0b420",
    "id": null,
    "metadata": {},
    "name": "SchedulerSettingModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulerSettingModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateSchedulingProfileInput!\n) {\n  updateSchedulingProfile(id: $id, input: $input) {\n    id\n    entityId\n    schedulerSettings\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "37b611aaa99ffc8b69221e3c340aece6";

export default node;
