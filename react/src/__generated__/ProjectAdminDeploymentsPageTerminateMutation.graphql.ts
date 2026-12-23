/**
 * @generated SignedSource<<9975ae24b36db84e30928b374df7d50c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type ProjectAdminDeploymentsPageTerminateMutation$variables = {
  id: string;
  isModel: boolean;
};
export type ProjectAdminDeploymentsPageTerminateMutation$data = {
  readonly terminateDeployment?: {
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly state: DeploymentState;
  };
  readonly terminateModelDeployment?: {
    readonly deployment: {
      readonly desiredState: DeploymentDesiredState;
      readonly id: string;
      readonly state: DeploymentState;
    } | null | undefined;
    readonly id: string;
  };
};
export type ProjectAdminDeploymentsPageTerminateMutation = {
  response: ProjectAdminDeploymentsPageTerminateMutation$data;
  variables: ProjectAdminDeploymentsPageTerminateMutation$variables;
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
    "name": "isModel"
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
  "name": "id",
  "storageKey": null
},
v3 = [
  (v2/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "state",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "desiredState",
    "storageKey": null
  }
],
v4 = [
  {
    "condition": "isModel",
    "kind": "Condition",
    "passingValue": true,
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "terminateModelDeployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "deployment",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  {
    "condition": "isModel",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "terminateDeployment",
        "plural": false,
        "selections": (v3/*: any*/),
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "selections": (v4/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "9c1f10d3055ab14dd6b6929bf9111ba9",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectAdminDeploymentsPageTerminateMutation(\n  $id: UUID!\n  $isModel: Boolean!\n) {\n  terminateModelDeployment(id: $id) @include(if: $isModel) {\n    id\n    deployment {\n      id\n      state\n      desiredState\n    }\n  }\n  terminateDeployment(id: $id) @skip(if: $isModel) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "5c61b3526628858d2e1e1c6ba489a627";

export default node;
