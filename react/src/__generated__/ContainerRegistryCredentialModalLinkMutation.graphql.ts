/**
 * @generated SignedSource<<cedb03471dd588bf58b3ac0d7105b1b8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CredentialContainerRegistryPairInput = {
  containerRegistryId: string;
  credentialId: string;
};
export type ContainerRegistryCredentialModalLinkMutation$variables = {
  input: CredentialContainerRegistryPairInput;
};
export type ContainerRegistryCredentialModalLinkMutation$data = {
  readonly linkCredentialContainerRegistry: {
    readonly containerRegistryId: string;
    readonly credentialId: string;
    readonly id: string;
  };
};
export type ContainerRegistryCredentialModalLinkMutation = {
  response: ContainerRegistryCredentialModalLinkMutation$data;
  variables: ContainerRegistryCredentialModalLinkMutation$variables;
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
    "concreteType": "CredentialContainerRegistry",
    "kind": "LinkedField",
    "name": "linkCredentialContainerRegistry",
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
        "name": "credentialId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "containerRegistryId",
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
    "name": "ContainerRegistryCredentialModalLinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryCredentialModalLinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c0f9ffccbfde2bddcb73bd746add7078",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryCredentialModalLinkMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryCredentialModalLinkMutation(\n  $input: CredentialContainerRegistryPairInput!\n) {\n  linkCredentialContainerRegistry(input: $input) {\n    id\n    credentialId\n    containerRegistryId\n  }\n}\n"
  }
};
})();

(node as any).hash = "bff00ab554a3498d48e7a20822737e5c";

export default node;
