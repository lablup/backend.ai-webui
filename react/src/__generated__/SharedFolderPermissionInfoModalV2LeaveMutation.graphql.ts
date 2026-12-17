/**
 * @generated SignedSource<<5597d558fefbaef8eeb8e563ee0ac5a1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type SharedFolderPermissionInfoModalV2LeaveMutation$variables = {
  id: string;
};
export type SharedFolderPermissionInfoModalV2LeaveMutation$data = {
  readonly leaveEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type SharedFolderPermissionInfoModalV2LeaveMutation = {
  response: SharedFolderPermissionInfoModalV2LeaveMutation$data;
  variables: SharedFolderPermissionInfoModalV2LeaveMutation$variables;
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
    "name": "leaveEntityShare",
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
    "name": "SharedFolderPermissionInfoModalV2LeaveMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SharedFolderPermissionInfoModalV2LeaveMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "0161e07b9535bd6ddcc61c343171b458",
    "id": null,
    "metadata": {},
    "name": "SharedFolderPermissionInfoModalV2LeaveMutation",
    "operationKind": "mutation",
    "text": "mutation SharedFolderPermissionInfoModalV2LeaveMutation(\n  $id: UUID!\n) {\n  leaveEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "3da2213220ff33a27f1cc413696e02c9";

export default node;
