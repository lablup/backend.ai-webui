/**
 * @generated SignedSource<<bcf356cf5c61c4fc1dfb50838262a885>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type RouteHealthStatus = "DEGRADED" | "HEALTHY" | "NOT_CHECKED" | "UNHEALTHY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SchedulingDeploymentDefaultSettingsFragment$data = {
  readonly deployment: {
    readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
    readonly defaultDeployingTimeoutSeconds: number;
    readonly routeCleanupTargetStatuses: ReadonlyArray<RouteHealthStatus>;
  };
  readonly " $fragmentType": "SchedulingDeploymentDefaultSettingsFragment";
};
export type SchedulingDeploymentDefaultSettingsFragment$key = {
  readonly " $data"?: SchedulingDeploymentDefaultSettingsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SchedulingDeploymentDefaultSettingsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SchedulingDeploymentDefaultSettingsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SchedulingDeployment",
      "kind": "LinkedField",
      "name": "deployment",
      "plural": false,
      "selections": [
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

(node as any).hash = "9f9588ccc01fdb8ac2cb77864d43a7b3";

export default node;
