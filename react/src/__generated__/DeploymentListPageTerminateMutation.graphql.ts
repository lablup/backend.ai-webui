/**
 * @generated SignedSource<<885e5560be97c82198bade57ddce22e3>>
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
  isModel: boolean;
};
export type DeploymentListPageTerminateMutation$data = {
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
    "name": "DeploymentListPageTerminateMutation",
    "selections": (v4/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentListPageTerminateMutation",
    "selections": (v4/*: any*/)
  },
  "params": {
    "cacheID": "977823708defe1b5d10addefa1d4d8b1",
    "id": null,
    "metadata": {},
    "name": "DeploymentListPageTerminateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentListPageTerminateMutation(\n  $id: UUID!\n  $isModel: Boolean!\n) {\n  terminateModelDeployment(id: $id) @include(if: $isModel) {\n    id\n    deployment {\n      id\n      state\n      desiredState\n    }\n  }\n  terminateDeployment(id: $id) @skip(if: $isModel) {\n    id\n    state\n    desiredState\n  }\n}\n"
  }
};
})();

(node as any).hash = "0e617b1136325261c36316bf57bbc7d4";

export default node;
