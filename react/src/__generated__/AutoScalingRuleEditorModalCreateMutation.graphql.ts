/**
 * @generated SignedSource<<220e8887e7f0a90b081af3d4f1f0c58b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateDeploymentAutoScalingRuleInput = {
  cooldownSeconds: number;
  maxReplicas?: number | null | undefined;
  maxThreshold?: string | null | undefined;
  metricPresetId: string;
  minReplicas?: number | null | undefined;
  minThreshold?: string | null | undefined;
  stepSize: number;
};
export type AutoScalingRuleEditorModalCreateMutation$variables = {
  deploymentId: string;
  input: CreateDeploymentAutoScalingRuleInput;
};
export type AutoScalingRuleEditorModalCreateMutation$data = {
  readonly createDeploymentAutoScalingRule: {
    readonly cooldownSeconds: number;
    readonly id: string;
    readonly maxReplicas: number | null | undefined;
    readonly maxThreshold: string | null | undefined;
    readonly metricPresetId: string;
    readonly minReplicas: number | null | undefined;
    readonly minThreshold: string | null | undefined;
    readonly stepSize: number;
  };
};
export type AutoScalingRuleEditorModalCreateMutation = {
  response: AutoScalingRuleEditorModalCreateMutation$data;
  variables: AutoScalingRuleEditorModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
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
        "name": "deploymentId",
        "variableName": "deploymentId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "DeploymentAutoScalingRule",
    "kind": "LinkedField",
    "name": "createDeploymentAutoScalingRule",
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
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AutoScalingRuleEditorModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AutoScalingRuleEditorModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c637b9247f0f5bc8da5fe419ff8e455c",
    "id": null,
    "metadata": {},
    "name": "AutoScalingRuleEditorModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation AutoScalingRuleEditorModalCreateMutation(\n  $deploymentId: UUID!\n  $input: CreateDeploymentAutoScalingRuleInput!\n) {\n  createDeploymentAutoScalingRule(deploymentId: $deploymentId, input: $input) {\n    id\n    metricPresetId\n    minThreshold\n    maxThreshold\n    stepSize\n    cooldownSeconds\n    minReplicas\n    maxReplicas\n  }\n}\n"
  }
};
})();

(node as any).hash = "18ed6765b253e9acd0743e3663461437";

export default node;
