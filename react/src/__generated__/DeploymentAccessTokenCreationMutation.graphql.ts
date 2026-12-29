/**
 * @generated SignedSource<<2a60ab9ded112838ba17f2f1fa5557ee>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateDeploymentAccessTokenInput = {
  expiresAt?: string | null | undefined;
};
export type DeploymentAccessTokenCreationMutation$variables = {
  deploymentId: string;
  input: CreateDeploymentAccessTokenInput;
};
export type DeploymentAccessTokenCreationMutation$data = {
  readonly createDeploymentAccessToken: {
    readonly accessToken: {
      readonly createdAt: string;
      readonly expiresAt: string | null | undefined;
      readonly fieldId: string;
      readonly id: string;
    };
    readonly token: string;
  };
};
export type DeploymentAccessTokenCreationMutation = {
  response: DeploymentAccessTokenCreationMutation$data;
  variables: DeploymentAccessTokenCreationMutation$variables;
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
    "concreteType": "CreateDeploymentAccessTokenPayload",
    "kind": "LinkedField",
    "name": "createDeploymentAccessToken",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "token",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "DeploymentAccessToken",
        "kind": "LinkedField",
        "name": "accessToken",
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
            "name": "fieldId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "createdAt",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "expiresAt",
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
    "name": "DeploymentAccessTokenCreationMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAccessTokenCreationMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "611cb4d07983bba6891a0fc12e1dc0ff",
    "id": null,
    "metadata": {},
    "name": "DeploymentAccessTokenCreationMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAccessTokenCreationMutation(\n  $deploymentId: UUID!\n  $input: CreateDeploymentAccessTokenInput!\n) {\n  createDeploymentAccessToken(deploymentId: $deploymentId, input: $input) {\n    token\n    accessToken {\n      id\n      fieldId\n      createdAt\n      expiresAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "964b11346b7ca63bb4a9c88c934234e9";

export default node;
