/**
 * @generated SignedSource<<54dded6d3267ae9120619d17dcebbbfb>>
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
export type ResourceGroupFairShareSettingModalMutation$variables = {
  id: string;
  input: UpdateSchedulingProfileInput;
};
export type ResourceGroupFairShareSettingModalMutation$data = {
  readonly updateSchedulingProfile: {
    readonly fairShare: {
      readonly defaultWeight: string;
      readonly halfLifeDays: number;
      readonly lookbackDays: number;
    };
    readonly id: string;
  };
};
export type ResourceGroupFairShareSettingModalMutation = {
  response: ResourceGroupFairShareSettingModalMutation$data;
  variables: ResourceGroupFairShareSettingModalMutation$variables;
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
        "concreteType": "SchedulingFairShare",
        "kind": "LinkedField",
        "name": "fairShare",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "halfLifeDays",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "lookbackDays",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "defaultWeight",
            "storageKey": null
          }
        ],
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
    "name": "ResourceGroupFairShareSettingModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupFairShareSettingModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ed6094b926f0cf865bc140b315a54c0b",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupFairShareSettingModalMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupFairShareSettingModalMutation(\n  $id: UUID!\n  $input: UpdateSchedulingProfileInput!\n) {\n  updateSchedulingProfile(id: $id, input: $input) {\n    id\n    fairShare {\n      halfLifeDays\n      lookbackDays\n      defaultWeight\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fc7b41f18ccd9cecbf9ea3e34501ff93";

export default node;
