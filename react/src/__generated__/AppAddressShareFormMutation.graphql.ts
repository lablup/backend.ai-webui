/**
 * @generated SignedSource<<b8c72f7a5ca934c40dd262812e7b5d6a>>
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
export type AppAddressShareFormMutation$variables = {
  input: CreateEntityShareInput;
};
export type AppAddressShareFormMutation$data = {
  readonly createEntityShare: {
    readonly createdAt: string;
    readonly id: string;
    readonly permissions: ReadonlyArray<PermissionBit>;
    readonly status: EntityShareStatus;
    readonly updatedAt: string;
  };
};
export type AppAddressShareFormMutation = {
  response: AppAddressShareFormMutation$data;
  variables: AppAddressShareFormMutation$variables;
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
        "name": "status",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "permissions",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "AppAddressShareFormMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressShareFormMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9f2a1a2bee800fdb7da3faa48c6d3417",
    "id": null,
    "metadata": {},
    "name": "AppAddressShareFormMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressShareFormMutation(\n  $input: CreateEntityShareInput!\n) {\n  createEntityShare(input: $input) {\n    id\n    status\n    permissions\n    createdAt\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "e08b44478df20070b7af3bfbb71cd7d4";

export default node;
