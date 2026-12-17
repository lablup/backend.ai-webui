/**
 * @generated SignedSource<<7af733ca93e27b11bf3e0cee7de649cc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type LoginSessionStatus = "ACTIVE" | "INVALIDATED" | "REVOKED" | "%future added value";
export type AdminUserLoginSessionListRevokeMutation$variables = {
  id: string;
};
export type AdminUserLoginSessionListRevokeMutation$data = {
  readonly revokeLoginSession: {
    readonly id: string;
    readonly invalidatedAt: string | null | undefined;
    readonly status: LoginSessionStatus;
  };
};
export type AdminUserLoginSessionListRevokeMutation = {
  response: AdminUserLoginSessionListRevokeMutation$data;
  variables: AdminUserLoginSessionListRevokeMutation$variables;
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
    "concreteType": "LoginSession",
    "kind": "LinkedField",
    "name": "revokeLoginSession",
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "invalidatedAt",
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
    "name": "AdminUserLoginSessionListRevokeMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserLoginSessionListRevokeMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "77ecc5694451449e39c5821e76caaae4",
    "id": null,
    "metadata": {},
    "name": "AdminUserLoginSessionListRevokeMutation",
    "operationKind": "mutation",
    "text": "mutation AdminUserLoginSessionListRevokeMutation(\n  $id: UUID!\n) {\n  revokeLoginSession(id: $id) {\n    id\n    status\n    invalidatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "b505c928e55c6689dba3516bc479bf13";

export default node;
