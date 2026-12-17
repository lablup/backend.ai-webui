/**
 * @generated SignedSource<<c765f3fd7b4e67a414dfa5f3495b1a14>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateCredentialInput = {
  name: string;
  scope?: CredentialScope | null | undefined;
  secret: unknown;
  settings?: unknown | null | undefined;
  type: string;
};
export type CredentialScope = {
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type ContainerRegistryCredentialModalCreateMutation$variables = {
  input: CreateCredentialInput;
};
export type ContainerRegistryCredentialModalCreateMutation$data = {
  readonly createCredential: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  };
};
export type ContainerRegistryCredentialModalCreateMutation = {
  response: ContainerRegistryCredentialModalCreateMutation$data;
  variables: ContainerRegistryCredentialModalCreateMutation$variables;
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
    "concreteType": "Credential",
    "kind": "LinkedField",
    "name": "createCredential",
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
        "name": "entityId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "name",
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
    "name": "ContainerRegistryCredentialModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryCredentialModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "d7e6a84146d4c46ece3a3f7f8973bad4",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryCredentialModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryCredentialModalCreateMutation(\n  $input: CreateCredentialInput!\n) {\n  createCredential(input: $input) {\n    id\n    entityId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "17b876693974c10bcfafe8b8923f9b38";

export default node;
