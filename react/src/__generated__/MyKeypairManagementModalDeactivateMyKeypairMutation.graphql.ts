/**
 * @generated SignedSource<<1d16d00d220ef15d92a12c0ea21d8951>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateMyKeypairInput = {
  accessKey: string;
  isActive: boolean;
};
export type MyKeypairManagementModalDeactivateMyKeypairMutation$variables = {
  input: UpdateMyKeypairInput;
};
export type MyKeypairManagementModalDeactivateMyKeypairMutation$data = {
  readonly updateMyKeypair: {
    readonly keypair: {
      readonly id: string;
      readonly isActive: boolean | null | undefined;
      readonly modifiedAt: string | null | undefined;
    };
  } | null | undefined;
};
export type MyKeypairManagementModalDeactivateMyKeypairMutation = {
  response: MyKeypairManagementModalDeactivateMyKeypairMutation$data;
  variables: MyKeypairManagementModalDeactivateMyKeypairMutation$variables;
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
    "concreteType": "UpdateMyKeypairPayload",
    "kind": "LinkedField",
    "name": "updateMyKeypair",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "KeyPairV2",
        "kind": "LinkedField",
        "name": "keypair",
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
            "name": "isActive",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "modifiedAt",
            "storageKey": null
          }
        ],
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
    "name": "MyKeypairManagementModalDeactivateMyKeypairMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "MyKeypairManagementModalDeactivateMyKeypairMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "019178d0ffa67accf8968cdcbbb1b3b8",
    "id": null,
    "metadata": {},
    "name": "MyKeypairManagementModalDeactivateMyKeypairMutation",
    "operationKind": "mutation",
    "text": "mutation MyKeypairManagementModalDeactivateMyKeypairMutation(\n  $input: UpdateMyKeypairInput!\n) {\n  updateMyKeypair(input: $input) {\n    keypair {\n      id\n      isActive\n      modifiedAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "2e61200e6ff23c515d42f718e027faf8";

export default node;
