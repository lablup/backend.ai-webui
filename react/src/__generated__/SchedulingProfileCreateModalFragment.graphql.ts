/**
 * @generated SignedSource<<6608ad8f28421dfcadac7d1764e9cf67>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type PreemptionMode = "RESCHEDULE" | "TERMINATE" | "%future added value";
export type PreemptionOrder = "FEWEST_SESSIONS" | "NEWEST" | "OLDEST" | "SMALLEST_RESOURCES" | "%future added value";
export type PreemptionVictimScope = "DOMAIN" | "PROJECT" | "RESOURCE_GROUP" | "USER" | "%future added value";
export type RouteHealthStatus = "DEGRADED" | "HEALTHY" | "NOT_CHECKED" | "UNHEALTHY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SchedulingProfileCreateModalFragment$data = {
  readonly agentSelector: string;
  readonly agentSelectorSettings: unknown;
  readonly allowFractionalResourceFragmentation: boolean;
  readonly cudaShareUnitMemory: number;
  readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
  readonly defaultIsPreemptible: boolean;
  readonly defaultPriority: number;
  readonly defaultTier: number;
  readonly deployment: {
    readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
    readonly defaultDeployingTimeoutSeconds: number;
    readonly routeCleanupTargetStatuses: ReadonlyArray<RouteHealthStatus>;
  };
  readonly fairShare: {
    readonly defaultWeight: string;
    readonly halfLifeDays: number;
    readonly lookbackDays: number;
    readonly resourceWeights: ReadonlyArray<{
      readonly slotName: string;
      readonly weight: string;
    }>;
  };
  readonly handlerOptions: unknown;
  readonly name: string;
  readonly pendingTimeoutSeconds: number;
  readonly preemption: {
    readonly enabled: boolean;
    readonly minRuntimeSeconds: number;
    readonly mode: PreemptionMode;
    readonly order: PreemptionOrder;
    readonly victimScope: PreemptionVictimScope;
  };
  readonly scheduler: string;
  readonly schedulerSettings: unknown;
  readonly " $fragmentType": "SchedulingProfileCreateModalFragment";
};
export type SchedulingProfileCreateModalFragment$key = {
  readonly " $data"?: SchedulingProfileCreateModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingProfileCreateModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "defaultAgentSelectionPolicy",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingProfileCreateModalFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    },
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
      "name": "agentSelector",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "agentSelectorSettings",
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
    (v0/*: any*/),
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
      "kind": "ScalarField",
      "name": "handlerOptions",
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
        (v0/*: any*/),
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
  "type": "SchedulingProfile",
  "abstractKey": null
};
})();

(node as any).hash = "4f52719c110748ea35893d14f6e9eafd";

export default node;
