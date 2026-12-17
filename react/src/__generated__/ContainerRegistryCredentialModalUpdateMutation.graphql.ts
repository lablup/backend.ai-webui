/**
 * @generated SignedSource<<f225f1bf320ce1d836c26bc2f61e53e5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateCredentialInput = {
  name?: string | null | undefined;
  secret?: unknown | null | undefined;
  settings?: unknown | null | undefined;
};
export type ContainerRegistryCredentialModalUpdateMutation$variables = {
  id: string;
  input: UpdateCredentialInput;
};
export type ContainerRegistryCredentialModalUpdateMutation$data = {
  readonly updateCredential: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly secretFields: ReadonlyArray<string>;
    readonly settings: unknown;
  };
};
export type ContainerRegistryCredentialModalUpdateMutation = {
  response: ContainerRegistryCredentialModalUpdateMutation$data;
  variables: ContainerRegistryCredentialModalUpdateMutation$variables;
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
    "name": "input"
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
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Credential",
    "kind": "LinkedField",
    "name": "updateCredential",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "settings",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "secretFields",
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
    "name": "ContainerRegistryCredentialModalUpdateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerRegistryCredentialModalUpdateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "43ad7996d48f40039181b0be633d6697",
    "id": null,
    "metadata": {},
    "name": "ContainerRegistryCredentialModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation ContainerRegistryCredentialModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateCredentialInput!\n) {\n  updateCredential(id: $id, input: $input) {\n    id\n    entityId\n    name\n    settings\n    secretFields\n  }\n}\n"
  }
};
})();

(node as any).hash = "a1bbb2a26cdda7d66d77d490ff3e6da1";

export default node;
