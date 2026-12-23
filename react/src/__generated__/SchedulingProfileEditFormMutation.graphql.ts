/**
 * @generated SignedSource<<55d58d3f251f04626daa7a214e1539a8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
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
export type SchedulingProfileEditFormMutation$variables = {
  id: string;
  input: UpdateSchedulingProfileInput;
};
export type SchedulingProfileEditFormMutation$data = {
  readonly updateSchedulingProfile: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"SchedulingDeploymentDefaultSettingsFragment" | "SchedulingFairShareSettingsFragment" | "SchedulingOrderingSettingsFragment" | "SchedulingPlacementSettingsFragment" | "SchedulingPreemptionSettingsFragment" | "SchedulingSessionDefaultSettingsFragment">;
  };
};
export type SchedulingProfileEditFormMutation = {
  response: SchedulingProfileEditFormMutation$data;
  variables: SchedulingProfileEditFormMutation$variables;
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "defaultAgentSelectionPolicy",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulingProfileEditFormMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "updateSchedulingProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingOrderingSettingsFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingPlacementSettingsFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingSessionDefaultSettingsFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingPreemptionSettingsFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingFairShareSettingsFragment"
          },
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SchedulingDeploymentDefaultSettingsFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileEditFormMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "updateSchedulingProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "scheduler",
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
            "name": "pendingTimeoutSeconds",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "handlerOptions",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "agentSelector",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "allowFractionalResourceFragmentation",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "defaultTier",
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
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "cudaShareUnitMemory",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingPreemption",
            "kind": "LinkedField",
            "name": "preemption",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "enabled",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "order",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "mode",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "minRuntimeSeconds",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "victimScope",
                "storageKey": null
              }
            ],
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
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "FairShareResourceWeight",
                "kind": "LinkedField",
                "name": "resourceWeights",
                "plural": true,
                "selections": [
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
                    "name": "weight",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingDeployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "defaultDeployingTimeoutSeconds",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "routeCleanupTargetStatuses",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "3d1e03e3e20133ba8744b299e17a20ad",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileEditFormMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulingProfileEditFormMutation(\n  $id: UUID!\n  $input: UpdateSchedulingProfileInput!\n) {\n  updateSchedulingProfile(id: $id, input: $input) {\n    id\n    ...SchedulingOrderingSettingsFragment\n    ...SchedulingPlacementSettingsFragment\n    ...SchedulingSessionDefaultSettingsFragment\n    ...SchedulingPreemptionSettingsFragment\n    ...SchedulingFairShareSettingsFragment\n    ...SchedulingDeploymentDefaultSettingsFragment\n  }\n}\n\nfragment SchedulingDeploymentDefaultSettingsFragment on SchedulingProfile {\n  deployment {\n    defaultAgentSelectionPolicy\n    defaultDeployingTimeoutSeconds\n    routeCleanupTargetStatuses\n  }\n}\n\nfragment SchedulingFairShareSettingsFragment on SchedulingProfile {\n  fairShare {\n    halfLifeDays\n    lookbackDays\n    defaultWeight\n    resourceWeights {\n      slotName\n      weight\n    }\n  }\n}\n\nfragment SchedulingOrderingSettingsFragment on SchedulingProfile {\n  scheduler\n  schedulerSettings\n  pendingTimeoutSeconds\n  handlerOptions\n}\n\nfragment SchedulingPlacementSettingsFragment on SchedulingProfile {\n  agentSelector\n  allowFractionalResourceFragmentation\n}\n\nfragment SchedulingPreemptionSettingsFragment on SchedulingProfile {\n  preemption {\n    enabled\n    order\n    mode\n    minRuntimeSeconds\n    victimScope\n  }\n}\n\nfragment SchedulingSessionDefaultSettingsFragment on SchedulingProfile {\n  defaultTier\n  defaultPriority\n  defaultIsPreemptible\n  defaultAgentSelectionPolicy\n  cudaShareUnitMemory\n}\n"
  }
};
})();

(node as any).hash = "bc07aa3060bec9bd4445da7bc1e34c57";

export default node;
