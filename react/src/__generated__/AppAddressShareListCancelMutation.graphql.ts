/**
 * @generated SignedSource<<581517ee3972e30d062ca929730f246d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type AppAddressShareListCancelMutation$variables = {
  id: string;
};
export type AppAddressShareListCancelMutation$data = {
  readonly cancelEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type AppAddressShareListCancelMutation = {
  response: AppAddressShareListCancelMutation$data;
  variables: AppAddressShareListCancelMutation$variables;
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
    "concreteType": "EntityShare",
    "kind": "LinkedField",
    "name": "cancelEntityShare",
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
        "name": "status",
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
    "name": "AppAddressShareListCancelMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressShareListCancelMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "8ab98b587542e12596685d594a9c6cec",
    "id": null,
    "metadata": {},
    "name": "AppAddressShareListCancelMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressShareListCancelMutation(\n  $id: UUID!\n) {\n  cancelEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "5873911674852498fee47c99a94ac09d";

export default node;
