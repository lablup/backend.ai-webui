/**
 * @generated SignedSource<<aa6f20a909106793ee912a5084e56627>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type DeploymentBasicInfoCardTerminateMutation$variables = {
  id: string;
};
export type DeploymentBasicInfoCardTerminateMutation$data = {
  readonly terminateDeployment: {
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly state: DeploymentState;
  };
};
export type DeploymentBasicInfoCardTerminateMutation = {
  response: DeploymentBasicInfoCardTerminateMutation$data;
  variables: DeploymentBasicInfoCardTerminateMutation$variables;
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
    "name": "DeploymentBasicInfoCardTerminateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentBasicInfoCardTerminateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "df938237c3efb745f6c8f2ff04f19102",
    "id": null,
    "metadata": {},
    "name": "DeploymentBasicInfoCardTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentBasicInfoCardTerminateMutation(\n  $id: UUID!\n) {\n  terminateDeployment(id: $id) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "6f1d143f71ad2cd589cb826016c540af";

export default node;
