/**
 * @generated SignedSource<<615614fd951bfb61de30f7733c1748e2>>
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
export type ResourceGroupDefaultSessionOptionsModalSchedulingMutation$variables = {
  id: string;
  input: UpdateSchedulingProfileInput;
};
export type ResourceGroupDefaultSessionOptionsModalSchedulingMutation$data = {
  readonly updateSchedulingProfile: {
    readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
    readonly defaultIsPreemptible: boolean;
    readonly defaultPriority: number;
    readonly handlerOptions: unknown;
    readonly id: string;
  };
};
export type ResourceGroupDefaultSessionOptionsModalSchedulingMutation = {
  response: ResourceGroupDefaultSessionOptionsModalSchedulingMutation$data;
  variables: ResourceGroupDefaultSessionOptionsModalSchedulingMutation$variables;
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
        "name": "defaultPriority",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultIsPreemptible",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "defaultAgentSelectionPolicy",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "handlerOptions",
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
    "name": "ResourceGroupDefaultSessionOptionsModalSchedulingMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupDefaultSessionOptionsModalSchedulingMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "64d2be6f9a1cd2686a9053be03f989c6",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupDefaultSessionOptionsModalSchedulingMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupDefaultSessionOptionsModalSchedulingMutation(\n  $id: UUID!\n  $input: UpdateSchedulingProfileInput!\n) {\n  updateSchedulingProfile(id: $id, input: $input) {\n    id\n    defaultPriority\n    defaultIsPreemptible\n    defaultAgentSelectionPolicy\n    handlerOptions\n  }\n}\n"
  }
};
})();

(node as any).hash = "d189db68e9aae8e60f5dc1cb9d2fb137";

export default node;
