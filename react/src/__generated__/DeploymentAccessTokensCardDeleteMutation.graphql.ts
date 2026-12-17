/**
 * @generated SignedSource<<6aa0b0e9ea998899096d6f54f090a613>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAccessTokensCardDeleteMutation$variables = {
  id: string;
};
export type DeploymentAccessTokensCardDeleteMutation$data = {
  readonly purgeDeploymentAccessToken: {
    readonly fieldId: string;
    readonly id: string;
  };
};
export type DeploymentAccessTokensCardDeleteMutation = {
  response: DeploymentAccessTokensCardDeleteMutation$data;
  variables: DeploymentAccessTokensCardDeleteMutation$variables;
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
    "concreteType": "DeploymentAccessToken",
    "kind": "LinkedField",
    "name": "purgeDeploymentAccessToken",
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
    "name": "DeploymentAccessTokensCardDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentAccessTokensCardDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d2c6290485da0fbbc5c3b3308882a903",
    "id": null,
    "metadata": {},
    "name": "DeploymentAccessTokensCardDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentAccessTokensCardDeleteMutation(\n  $id: UUID!\n) {\n  purgeDeploymentAccessToken(id: $id) {\n    id\n    fieldId\n  }\n}\n"
  }
};
})();

(node as any).hash = "5c99fef154de95b647af74550fa72ad9";

export default node;
