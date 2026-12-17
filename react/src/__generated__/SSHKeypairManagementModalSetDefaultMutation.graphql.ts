/**
 * @generated SignedSource<<fbef1fe26177f5c847f8d00ff07fb962>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateSSHKeyInput = {
  isDefault: boolean;
};
export type SSHKeypairManagementModalSetDefaultMutation$variables = {
  id: string;
  input: UpdateSSHKeyInput;
};
export type SSHKeypairManagementModalSetDefaultMutation$data = {
  readonly updateSshKey: {
    readonly id: string;
    readonly isDefault: boolean;
  };
};
export type SSHKeypairManagementModalSetDefaultMutation = {
  response: SSHKeypairManagementModalSetDefaultMutation$data;
  variables: SSHKeypairManagementModalSetDefaultMutation$variables;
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
    "concreteType": "SSHKey",
    "kind": "LinkedField",
    "name": "updateSshKey",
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
    "name": "SSHKeypairManagementModalSetDefaultMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeypairManagementModalSetDefaultMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "831c16be00a7551f8510e9367b42b565",
    "id": null,
    "metadata": {},
    "name": "SSHKeypairManagementModalSetDefaultMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeypairManagementModalSetDefaultMutation(\n  $id: UUID!\n  $input: UpdateSSHKeyInput!\n) {\n  updateSshKey(id: $id, input: $input) {\n    id\n    isDefault\n  }\n}\n"
  }
};
})();

(node as any).hash = "9ca45b5c7325571da89bfabc46497998";

export default node;
