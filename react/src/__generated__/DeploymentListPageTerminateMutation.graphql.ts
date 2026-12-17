/**
 * @generated SignedSource<<71cdf90fa848d6a608bf033da364d1af>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type DeploymentListPageTerminateMutation$variables = {
  id: string;
};
export type DeploymentListPageTerminateMutation$data = {
  readonly terminateDeployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly state: DeploymentState;
  };
};
export type DeploymentListPageTerminateMutation = {
  response: DeploymentListPageTerminateMutation$data;
  variables: DeploymentListPageTerminateMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "Deployment",
    "kind": "LinkedField",
    "name": "terminateDeployment",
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
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentListPageTerminateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentListPageTerminateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c206d3d4de74920167e4d6419615a8c0",
    "id": null,
    "metadata": {},
    "name": "DeploymentListPageTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentListPageTerminateMutation(\n  $id: UUID!\n) {\n  terminateDeployment(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "dcf61aee439d92d1e4d967baff5b817e";

export default node;
