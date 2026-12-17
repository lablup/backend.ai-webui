/**
 * @generated SignedSource<<3feb121ba76f9fb0cde2fedebc1a6591>>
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
export type DeploymentAccessTokensCardCreateMutation$variables = {
  deploymentId: string;
  input: CreateDeploymentAccessTokenInput;
};
export type DeploymentAccessTokensCardCreateMutation$data = {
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
export type DeploymentAccessTokensCardCreateMutation = {
  response: DeploymentAccessTokensCardCreateMutation$data;
  variables: DeploymentAccessTokensCardCreateMutation$variables;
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
    "name": "DeploymentAccessTokensCardCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAccessTokensCardCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c2ca8bacfdafc6a3be23680091ceb793",
    "id": null,
    "metadata": {},
    "name": "DeploymentAccessTokensCardCreateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAccessTokensCardCreateMutation(\n  $deploymentId: UUID!\n  $input: CreateDeploymentAccessTokenInput!\n) {\n  createDeploymentAccessToken(deploymentId: $deploymentId, input: $input) {\n    token\n    accessToken {\n      id\n      fieldId\n      createdAt\n      expiresAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f008730f80cd1d743a1cfdb5b9faaa67";

export default node;
