/**
 * @generated SignedSource<<66d9be95a5c3f637d6e33b3fda876e4a>>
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
};
export type ProjectAdminDeploymentsPageTerminateMutation$data = {
  readonly terminateDeployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly state: DeploymentState;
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
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c889f19b47e80263765b06fcc68f6646",
    "id": null,
    "metadata": {},
    "name": "ProjectAdminDeploymentsPageTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectAdminDeploymentsPageTerminateMutation(\n  $id: UUID!\n) {\n  terminateDeployment(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "f0364db1a27bc57ad3eca6e4f177ff7a";

export default node;
