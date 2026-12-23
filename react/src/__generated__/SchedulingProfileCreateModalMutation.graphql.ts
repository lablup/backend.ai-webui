/**
 * @generated SignedSource<<a9340ff403cd787aee002c0166e10aa7>>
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
export type CreateSchedulingProfileInput = {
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
  name: string;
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
export type SchedulingProfileCreateModalMutation$variables = {
  input: CreateSchedulingProfileInput;
};
export type SchedulingProfileCreateModalMutation$data = {
  readonly adminCreateSchedulingProfile: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  };
};
export type SchedulingProfileCreateModalMutation = {
  response: SchedulingProfileCreateModalMutation$data;
  variables: SchedulingProfileCreateModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "SchedulingProfile",
    "kind": "LinkedField",
    "name": "adminCreateSchedulingProfile",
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
        "name": "name",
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
    "name": "SchedulingProfileCreateModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileCreateModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "334a4efaa3b50789fb6f9fe1e9db2fde",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileCreateModalMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulingProfileCreateModalMutation(\n  $input: CreateSchedulingProfileInput!\n) {\n  adminCreateSchedulingProfile(input: $input) {\n    id\n    entityId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "b178ff9d39c6335a7629b4a69afc2070";

export default node;
