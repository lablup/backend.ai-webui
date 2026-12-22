/**
 * @generated SignedSource<<e97294e5326008f5719190d7635cb126>>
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
export type SSHKeyListSetDefaultMutation$variables = {
  id: string;
  input: UpdateSSHKeyInput;
};
export type SSHKeyListSetDefaultMutation$data = {
  readonly updateSshKey: {
    readonly id: string;
    readonly isDefault: boolean;
  };
};
export type SSHKeyListSetDefaultMutation = {
  response: SSHKeyListSetDefaultMutation$data;
  variables: SSHKeyListSetDefaultMutation$variables;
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
    "name": "SSHKeyListSetDefaultMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeyListSetDefaultMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "52b934c5124f5dc474b13ce692d4bd05",
    "id": null,
    "metadata": {},
    "name": "SSHKeyListSetDefaultMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeyListSetDefaultMutation(\n  $id: UUID!\n  $input: UpdateSSHKeyInput!\n) {\n  updateSshKey(id: $id, input: $input) {\n    id\n    isDefault\n  }\n}\n"
  }
};
})();

(node as any).hash = "8d729ff6140243bb10ce96bedd685e68";

export default node;
