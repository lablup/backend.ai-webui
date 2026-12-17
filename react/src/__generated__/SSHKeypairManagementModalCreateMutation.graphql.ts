/**
 * @generated SignedSource<<13300ebd6143b9b2fe64591e00f237ee>>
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
export type SSHKeypairManagementModalCreateMutation$variables = {
  input: CreateMySSHKeyInput;
};
export type SSHKeypairManagementModalCreateMutation$data = {
  readonly createMySshKey: {
    readonly id: string;
    readonly isDefault: boolean;
    readonly publicKey: string;
  };
};
export type SSHKeypairManagementModalCreateMutation = {
  response: SSHKeypairManagementModalCreateMutation$data;
  variables: SSHKeypairManagementModalCreateMutation$variables;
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
    "name": "SSHKeypairManagementModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeypairManagementModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "7fa80a7c510a3474c475b09c9797ca7c",
    "id": null,
    "metadata": {},
    "name": "SSHKeypairManagementModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeypairManagementModalCreateMutation(\n  $input: CreateMySSHKeyInput!\n) {\n  createMySshKey(input: $input) {\n    id\n    publicKey\n    isDefault\n  }\n}\n"
  }
};
})();

(node as any).hash = "00660d5f4eb767daaa6d44986ff94c84";

export default node;
