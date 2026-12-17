/**
 * @generated SignedSource<<131a6b3f346c062a044218fca5bd02f0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type CreateEntityShareInput = {
  expiresAt?: string | null | undefined;
  permissions?: ReadonlyArray<PermissionBit> | null | undefined;
  recipient: EntityShareRecipient;
  targetEntityId: string;
  targetEntityType: string;
};
export type EntityShareRecipient = {
  email?: string | null | undefined;
  projectId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type InviteFolderSettingModalCreateShareMutation$variables = {
  input: CreateEntityShareInput;
};
export type InviteFolderSettingModalCreateShareMutation$data = {
  readonly createEntityShare: {
    readonly entityId: string;
    readonly id: string;
    readonly permissions: ReadonlyArray<PermissionBit>;
    readonly recipientEmail: string | null | undefined;
    readonly status: EntityShareStatus;
  };
};
export type InviteFolderSettingModalCreateShareMutation = {
  response: InviteFolderSettingModalCreateShareMutation$data;
  variables: InviteFolderSettingModalCreateShareMutation$variables;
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
    "concreteType": "EntityShare",
    "kind": "LinkedField",
    "name": "createEntityShare",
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
        "name": "entityId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "recipientEmail",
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
        "name": "permissions",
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
    "name": "InviteFolderSettingModalCreateShareMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "InviteFolderSettingModalCreateShareMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "998dd41cd121ecc891d3fc429f7108ff",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalCreateShareMutation",
    "operationKind": "mutation",
    "text": "mutation InviteFolderSettingModalCreateShareMutation(\n  $input: CreateEntityShareInput!\n) {\n  createEntityShare(input: $input) {\n    id\n    entityId\n    recipientEmail\n    status\n    permissions\n  }\n}\n"
  }
};
})();

(node as any).hash = "8e5195612b89b1ac791f6b611d554b28";

export default node;
