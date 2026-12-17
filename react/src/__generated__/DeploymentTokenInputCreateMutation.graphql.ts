/**
 * @generated SignedSource<<254cf031c04f1868b7455e2b6f94dac8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentTokenInputCreateMutation$variables = {
  deploymentId: string;
  expiresAt?: string | null | undefined;
};
export type DeploymentTokenInputCreateMutation$data = {
  readonly createDeploymentAccessToken: {
    readonly accessToken: {
      readonly expiresAt: string | null | undefined;
      readonly fieldId: string;
    };
    readonly token: string;
  };
};
export type DeploymentTokenInputCreateMutation = {
  response: DeploymentTokenInputCreateMutation$data;
  variables: DeploymentTokenInputCreateMutation$variables;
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
    "name": "expiresAt"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "deploymentId",
    "variableName": "deploymentId"
  },
  {
    "fields": [
      {
        "kind": "Variable",
        "name": "expiresAt",
        "variableName": "expiresAt"
      }
    ],
    "kind": "ObjectValue",
    "name": "input"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "token",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "expiresAt",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentTokenInputCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "CreateDeploymentAccessTokenPayload",
        "kind": "LinkedField",
        "name": "createDeploymentAccessToken",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentAccessToken",
            "kind": "LinkedField",
            "name": "accessToken",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentTokenInputCreateMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "CreateDeploymentAccessTokenPayload",
        "kind": "LinkedField",
        "name": "createDeploymentAccessToken",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentAccessToken",
            "kind": "LinkedField",
            "name": "accessToken",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "1a7f42a26ad3e75905d4cf2e0e05fe32",
    "id": null,
    "metadata": {},
    "name": "DeploymentTokenInputCreateMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentTokenInputCreateMutation(\n  $deploymentId: UUID!\n  $expiresAt: DateTime\n) {\n  createDeploymentAccessToken(deploymentId: $deploymentId, input: {expiresAt: $expiresAt}) {\n    token\n    accessToken {\n      fieldId\n      expiresAt\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "b2b4dd212c955a0de06de2bb3cc268ef";

export default node;
