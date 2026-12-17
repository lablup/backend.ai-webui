/**
 * @generated SignedSource<<8b4309e9d777bdb9fc31ec45b449e728>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AutoScalingRuleListNodesFragment$data = ReadonlyArray<{
  readonly cooldownSeconds: number;
  readonly createdAt: string;
  readonly id: string;
  readonly lastTriggeredAt: string | null | undefined;
  readonly maxReplicas: number | null | undefined;
  readonly maxThreshold: string | null | undefined;
  readonly metricPresetId: string;
  readonly minReplicas: number | null | undefined;
  readonly minThreshold: string | null | undefined;
  readonly stepSize: number;
  readonly " $fragmentSpreads": FragmentRefs<"AutoScalingRuleEditorModalFragment">;
  readonly " $fragmentType": "AutoScalingRuleListNodesFragment";
} | null | undefined>;
export type AutoScalingRuleListNodesFragment$key = ReadonlyArray<{
  readonly " $data"?: AutoScalingRuleListNodesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AutoScalingRuleListNodesFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "AutoScalingRuleListNodesFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "metricPresetId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "minThreshold",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxThreshold",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "stepSize",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "cooldownSeconds",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "minReplicas",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxReplicas",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "lastTriggeredAt",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AutoScalingRuleEditorModalFragment"
    }
  ],
  "type": "DeploymentAutoScalingRule",
  "abstractKey": null
};

(node as any).hash = "9c02acc111db8d9999883854a7b8f6ee";

export default node;
