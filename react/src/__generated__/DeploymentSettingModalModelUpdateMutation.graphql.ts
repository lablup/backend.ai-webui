/**
 * @generated SignedSource<<37728816e15aa50346be6910edbdd119>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateModelDeploymentInput = {
  deployingTimeoutSeconds?: number | null | undefined;
  name?: string | null | undefined;
  revisionHistoryLimit?: number | null | undefined;
  strategy?: string | null | undefined;
  strategySettings?: unknown | null | undefined;
};
export type DeploymentSettingModalModelUpdateMutation$variables = {
  id: string;
  input: UpdateModelDeploymentInput;
};
export type DeploymentSettingModalModelUpdateMutation$data = {
  readonly updateModelDeployment: {
    readonly deployment: {
      readonly id: string;
      readonly name: string;
      readonly updatedAt: string;
    } | null | undefined;
    readonly id: string;
  };
};
export type DeploymentSettingModalModelUpdateMutation = {
  response: DeploymentSettingModalModelUpdateMutation$data;
  variables: DeploymentSettingModalModelUpdateMutation$variables;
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
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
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
    "concreteType": "ModelDeployment",
    "kind": "LinkedField",
    "name": "updateModelDeployment",
    "plural": false,
    "selections": [
      (v1/*: any*/),
      {
        "alias": null,
        "args": null,
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v1/*: any*/),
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
            "name": "updatedAt",
            "storageKey": null
          }
        ],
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
    "name": "DeploymentSettingModalModelUpdateMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentSettingModalModelUpdateMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "4460b28754ea0e58fd7d89887a68f247",
    "id": null,
    "metadata": {},
    "name": "DeploymentSettingModalModelUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentSettingModalModelUpdateMutation(\n  $id: UUID!\n  $input: UpdateModelDeploymentInput!\n) {\n  updateModelDeployment(id: $id, input: $input) {\n    id\n    deployment {\n      id\n      name\n      updatedAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8df8ce262bc11d412239d8083d0184ee";

export default node;
