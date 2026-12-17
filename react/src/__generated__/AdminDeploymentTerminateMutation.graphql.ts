/**
 * @generated SignedSource<<a69da341ea47352a111f787af1c31d47>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type AdminDeploymentTerminateMutation$variables = {
  id: string;
};
export type AdminDeploymentTerminateMutation$data = {
  readonly terminateDeployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly state: DeploymentState;
  };
};
export type AdminDeploymentTerminateMutation = {
  response: AdminDeploymentTerminateMutation$data;
  variables: AdminDeploymentTerminateMutation$variables;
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
    "name": "AdminDeploymentTerminateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentTerminateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "a09660aadfd9202d4953a52360bc9a2c",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminDeploymentTerminateMutation(\n  $id: UUID!\n) {\n  terminateDeployment(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "3c3c9649fed9cd87ade6c8addeb549ae";

export default node;
