/**
 * @generated SignedSource<<b11a35276e41df5605ed642ec51059d5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type InviteFolderSettingModalRevokeShareMutation$variables = {
  id: string;
};
export type InviteFolderSettingModalRevokeShareMutation$data = {
  readonly revokeEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type InviteFolderSettingModalRevokeShareMutation = {
  response: InviteFolderSettingModalRevokeShareMutation$data;
  variables: InviteFolderSettingModalRevokeShareMutation$variables;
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
    "name": "revokeEntityShare",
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
    "name": "InviteFolderSettingModalRevokeShareMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "InviteFolderSettingModalRevokeShareMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "2c5296ec8aa4c8e8b6d7519c34e4e7c8",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalRevokeShareMutation",
    "operationKind": "mutation",
    "text": "mutation InviteFolderSettingModalRevokeShareMutation(\n  $id: UUID!\n) {\n  revokeEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "c829316b17e3fcac986f167316f31eb7";

export default node;
