/**
 * @generated SignedSource<<18bf0edd6c4f3120d464fc2f27825858>>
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
  isModel: boolean;
};
export type AdminDeploymentTerminateMutation$data = {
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
    "name": "AdminDeploymentTerminateMutation",
    "selections": (v4/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminDeploymentTerminateMutation",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "1bc60b3e17a77b2a8b99e3315440cb18",
    "id": null,
    "metadata": {},
    "name": "AdminDeploymentTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation AdminDeploymentTerminateMutation(\n  $id: UUID!\n  $isModel: Boolean!\n) {\n  terminateModelDeployment(id: $id) @include(if: $isModel) {\n    id\n    deployment {\n      id\n      state\n      desiredState\n    }\n  }\n  terminateDeployment(id: $id) @skip(if: $isModel) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "573c6c54f87e44752cc367f2469336d7";

export default node;
