/**
 * @generated SignedSource<<d62fb54f3f71048ca98d06693674f231>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type InviteFolderSettingModalCancelShareMutation$variables = {
  id: string;
};
export type InviteFolderSettingModalCancelShareMutation$data = {
  readonly cancelEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type InviteFolderSettingModalCancelShareMutation = {
  response: InviteFolderSettingModalCancelShareMutation$data;
  variables: InviteFolderSettingModalCancelShareMutation$variables;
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
    "name": "InviteFolderSettingModalCancelShareMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "InviteFolderSettingModalCancelShareMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "b11cb1d3ae04f989b1a98c1a8ae69b8d",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalCancelShareMutation",
    "operationKind": "mutation",
    "text": "mutation InviteFolderSettingModalCancelShareMutation(\n  $id: UUID!\n) {\n  cancelEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "710ff4d4ac2ff5df16dfc0f2d14225db";

export default node;
