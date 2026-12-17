/**
 * @generated SignedSource<<607b8c331c885bf515745dbd17624127>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateDeploymentAutoScalingRuleInput = {
  cooldownSeconds?: number | null | undefined;
  maxReplicas?: number | null | undefined;
  maxThreshold?: string | null | undefined;
  metricPresetId?: string | null | undefined;
  minReplicas?: number | null | undefined;
  minThreshold?: string | null | undefined;
  stepSize?: number | null | undefined;
};
export type AutoScalingRuleEditorModalUpdateMutation$variables = {
  id: string;
  input: UpdateDeploymentAutoScalingRuleInput;
};
export type AutoScalingRuleEditorModalUpdateMutation$data = {
  readonly updateDeploymentAutoScalingRule: {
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
export type AutoScalingRuleEditorModalUpdateMutation = {
  response: AutoScalingRuleEditorModalUpdateMutation$data;
  variables: AutoScalingRuleEditorModalUpdateMutation$variables;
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
    "concreteType": "DeploymentAutoScalingRule",
    "kind": "LinkedField",
    "name": "updateDeploymentAutoScalingRule",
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
    "name": "AutoScalingRuleEditorModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AutoScalingRuleEditorModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "67d40575abef7e532caf7c30ec3dc893",
    "id": null,
    "metadata": {},
    "name": "AutoScalingRuleEditorModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation AutoScalingRuleEditorModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateDeploymentAutoScalingRuleInput!\n) {\n  updateDeploymentAutoScalingRule(id: $id, input: $input) {\n    id\n    metricPresetId\n    minThreshold\n    maxThreshold\n    stepSize\n    cooldownSeconds\n    minReplicas\n    maxReplicas\n  }\n}\n"
  }
};
})();

(node as any).hash = "fa2732c8da2605b19649dcb5472b5649";

export default node;
