/**
 * @generated SignedSource<<0357876bcfe26ac37f055450c7b248f5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CreateMySSHKeyInput = {
  publicKey: string;
};
export type SSHKeyListCreateMutation$variables = {
  input: CreateMySSHKeyInput;
};
export type SSHKeyListCreateMutation$data = {
  readonly createMySshKey: {
    readonly id: string;
    readonly isDefault: boolean;
    readonly publicKey: string;
  };
};
export type SSHKeyListCreateMutation = {
  response: SSHKeyListCreateMutation$data;
  variables: SSHKeyListCreateMutation$variables;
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
    "concreteType": "SSHKey",
    "kind": "LinkedField",
    "name": "createMySshKey",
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
        "name": "publicKey",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "isDefault",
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
    "name": "SSHKeyListCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeyListCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c198e5376909f758d16d6670c0a9a14c",
    "id": null,
    "metadata": {},
    "name": "SSHKeyListCreateMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeyListCreateMutation(\n  $input: CreateMySSHKeyInput!\n) {\n  createMySshKey(input: $input) {\n    id\n    publicKey\n    isDefault\n  }\n}\n"
  }
};
})();

(node as any).hash = "552653cdec7627e507ccb0a42eaabd75";

export default node;
