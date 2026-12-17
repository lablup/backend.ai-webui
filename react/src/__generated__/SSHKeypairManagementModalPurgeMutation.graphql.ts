/**
 * @generated SignedSource<<3f471f88bc10ea238fcc93c610bb98d9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SSHKeypairManagementModalPurgeMutation$variables = {
  id: string;
};
export type SSHKeypairManagementModalPurgeMutation$data = {
  readonly purgeSshKey: {
    readonly id: string;
  };
};
export type SSHKeypairManagementModalPurgeMutation = {
  response: SSHKeypairManagementModalPurgeMutation$data;
  variables: SSHKeypairManagementModalPurgeMutation$variables;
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
    "concreteType": "SSHKey",
    "kind": "LinkedField",
    "name": "purgeSshKey",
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
    "name": "SSHKeypairManagementModalPurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeypairManagementModalPurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f1cb0fe8a9de2b177b4f76a6ce84a86b",
    "id": null,
    "metadata": {},
    "name": "SSHKeypairManagementModalPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeypairManagementModalPurgeMutation(\n  $id: UUID!\n) {\n  purgeSshKey(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c9223bc045534f879d1b01be8f36a9e4";

export default node;
