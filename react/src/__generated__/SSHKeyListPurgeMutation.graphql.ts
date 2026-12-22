/**
 * @generated SignedSource<<ad9a3405f9f089246cf292c84425a690>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SSHKeyListPurgeMutation$variables = {
  id: string;
};
export type SSHKeyListPurgeMutation$data = {
  readonly purgeSshKey: {
    readonly id: string;
  };
};
export type SSHKeyListPurgeMutation = {
  response: SSHKeyListPurgeMutation$data;
  variables: SSHKeyListPurgeMutation$variables;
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
    "name": "SSHKeyListPurgeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SSHKeyListPurgeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "f2ecc2e3806722f31888693ca0dbacf8",
    "id": null,
    "metadata": {},
    "name": "SSHKeyListPurgeMutation",
    "operationKind": "mutation",
    "text": "mutation SSHKeyListPurgeMutation(\n  $id: UUID!\n) {\n  purgeSshKey(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "9c9133b1f6a117aad30f8f7def84859a";

export default node;
