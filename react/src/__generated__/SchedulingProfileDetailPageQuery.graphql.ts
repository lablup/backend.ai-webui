/**
 * @generated SignedSource<<cf201f631b0900918bf5211c93f51c1d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type SchedulingProfileDetailPageQuery$variables = {
  id: string;
};
export type SchedulingProfileDetailPageQuery$data = {
  readonly schedulingProfile: Result<{
    readonly name: string;
    readonly " $fragmentSpreads": FragmentRefs<"SchedulingDeploymentDefaultSettingsFragment" | "SchedulingFairShareSettingsFragment" | "SchedulingOrderingSettingsFragment" | "SchedulingPlacementSettingsFragment" | "SchedulingPreemptionSettingsFragment" | "SchedulingProfileCreateModalFragment" | "SchedulingSessionDefaultSettingsFragment">;
  } | null | undefined, unknown>;
};
export type SchedulingProfileDetailPageQuery = {
  response: SchedulingProfileDetailPageQuery$data;
  variables: SchedulingProfileDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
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
    "name": "SchedulingProfileDetailPageQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "SchedulingProfile",
          "kind": "LinkedField",
          "name": "schedulingProfile",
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
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "SchedulingProfileCreateModalFragment"
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileDetailPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "schedulingProfile",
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
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "58a84beabd64b1cc388d87d6538da55e",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileDetailPageQuery",
    "operationKind": "query",
    "text": "query SchedulingProfileDetailPageQuery(\n  $id: UUID!\n) {\n  schedulingProfile(id: $id) {\n    name\n    ...SchedulingOrderingSettingsFragment\n    ...SchedulingPlacementSettingsFragment\n    ...SchedulingSessionDefaultSettingsFragment\n    ...SchedulingPreemptionSettingsFragment\n    ...SchedulingFairShareSettingsFragment\n    ...SchedulingDeploymentDefaultSettingsFragment\n    ...SchedulingProfileCreateModalFragment\n    id\n  }\n}\n\nfragment SchedulingDeploymentDefaultSettingsFragment on SchedulingProfile {\n  deployment {\n    defaultAgentSelectionPolicy\n    defaultDeployingTimeoutSeconds\n    routeCleanupTargetStatuses\n  }\n}\n\nfragment SchedulingFairShareSettingsFragment on SchedulingProfile {\n  fairShare {\n    halfLifeDays\n    lookbackDays\n    defaultWeight\n    resourceWeights {\n      slotName\n      weight\n    }\n  }\n}\n\nfragment SchedulingOrderingSettingsFragment on SchedulingProfile {\n  scheduler\n  schedulerSettings\n  pendingTimeoutSeconds\n  handlerOptions\n}\n\nfragment SchedulingPlacementSettingsFragment on SchedulingProfile {\n  agentSelector\n  allowFractionalResourceFragmentation\n}\n\nfragment SchedulingPreemptionSettingsFragment on SchedulingProfile {\n  preemption {\n    enabled\n    order\n    mode\n    minRuntimeSeconds\n    victimScope\n  }\n}\n\nfragment SchedulingProfileCreateModalFragment on SchedulingProfile {\n  name\n  scheduler\n  schedulerSettings\n  agentSelector\n  agentSelectorSettings\n  pendingTimeoutSeconds\n  allowFractionalResourceFragmentation\n  defaultTier\n  defaultPriority\n  defaultIsPreemptible\n  defaultAgentSelectionPolicy\n  cudaShareUnitMemory\n  handlerOptions\n  preemption {\n    enabled\n    order\n    mode\n    minRuntimeSeconds\n    victimScope\n  }\n  fairShare {\n    halfLifeDays\n    lookbackDays\n    defaultWeight\n    resourceWeights {\n      slotName\n      weight\n    }\n  }\n  deployment {\n    defaultAgentSelectionPolicy\n    defaultDeployingTimeoutSeconds\n    routeCleanupTargetStatuses\n  }\n}\n\nfragment SchedulingSessionDefaultSettingsFragment on SchedulingProfile {\n  defaultTier\n  defaultPriority\n  defaultIsPreemptible\n  defaultAgentSelectionPolicy\n  cudaShareUnitMemory\n}\n"
  }
};
})();

(node as any).hash = "777dd02d9d9d2e6b4519e0593c46596b";

export default node;
