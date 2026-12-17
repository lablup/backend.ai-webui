/**
 * @generated SignedSource<<c5af2501689533fb7ca26c7acd6f5296>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AutoScalingRuleEditorModalFragment$data = {
  readonly cooldownSeconds: number;
  readonly fieldId: string;
  readonly id: string;
  readonly maxReplicas: number | null | undefined;
  readonly maxThreshold: string | null | undefined;
  readonly metricPresetId: string;
  readonly minReplicas: number | null | undefined;
  readonly minThreshold: string | null | undefined;
  readonly stepSize: number;
  readonly " $fragmentType": "AutoScalingRuleEditorModalFragment";
};
export type AutoScalingRuleEditorModalFragment$key = {
  readonly " $data"?: AutoScalingRuleEditorModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AutoScalingRuleEditorModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AutoScalingRuleEditorModalFragment",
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
      "name": "fieldId",
      "storageKey": null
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
    }
  ],
  "type": "DeploymentAutoScalingRule",
  "abstractKey": null
};

(node as any).hash = "6856b53c82b31f6330617c3395055e47";

export default node;
