/**
 * @generated SignedSource<<08f673ac17ae7a3f3f2a13edc4bd84be>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type LoginSessionStatus = "ACTIVE" | "INVALIDATED" | "REVOKED" | "%future added value";
export type AdminUserLoginSessionListRevokeUserMutation$variables = {
  userId: string;
};
export type AdminUserLoginSessionListRevokeUserMutation$data = {
  readonly revokeUserLoginSessions: {
    readonly revokedSessions: ReadonlyArray<{
      readonly id: string;
      readonly invalidatedAt: string | null | undefined;
      readonly status: LoginSessionStatus;
    }>;
  };
};
export type AdminUserLoginSessionListRevokeUserMutation = {
  response: AdminUserLoginSessionListRevokeUserMutation$data;
  variables: AdminUserLoginSessionListRevokeUserMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "userId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "userId"
      }
    ],
    "concreteType": "RevokedLoginSessionsPayload",
    "kind": "LinkedField",
    "name": "revokeUserLoginSessions",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "LoginSession",
        "kind": "LinkedField",
        "name": "revokedSessions",
        "plural": true,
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AdminUserLoginSessionListRevokeUserMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminUserLoginSessionListRevokeUserMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "75f43822ff4963ba1fdabbfa29eb3f90",
    "id": null,
    "metadata": {},
    "name": "AdminUserLoginSessionListRevokeUserMutation",
    "operationKind": "mutation",
    "text": "mutation AdminUserLoginSessionListRevokeUserMutation(\n  $userId: UUID!\n) {\n  revokeUserLoginSessions(id: $userId) {\n    revokedSessions {\n      id\n      status\n      invalidatedAt\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9109ea86ce072b83dfb1c0b9ea82c751";

export default node;
