/**
 * @generated SignedSource<<c8e11e3b721a341c6265b80944d933d0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeleteDeploymentInput = {
  id: string;
};
export type DeploymentHeaderActionsDeleteMutation$variables = {
  input: DeleteDeploymentInput;
};
export type DeploymentHeaderActionsDeleteMutation$data = {
  readonly deleteModelDeployment: {
    readonly id: string;
  } | null | undefined;
};
export type DeploymentHeaderActionsDeleteMutation = {
  response: DeploymentHeaderActionsDeleteMutation$data;
  variables: DeploymentHeaderActionsDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "DeleteDeploymentPayload",
    "kind": "LinkedField",
    "name": "deleteModelDeployment",
    "plural": false,
    "selections": [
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentHeaderActionsDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentHeaderActionsDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6e85728ac42e1219d37c08d7da0a53aa",
    "id": null,
    "metadata": {},
    "name": "DeploymentHeaderActionsDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation DeploymentHeaderActionsDeleteMutation(\n  $input: DeleteDeploymentInput!\n) {\n  deleteModelDeployment(input: $input) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "e580b63800d7c7b3073e4dd4fa15fc10";

export default node;
