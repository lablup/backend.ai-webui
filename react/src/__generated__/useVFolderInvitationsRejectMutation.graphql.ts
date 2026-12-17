/**
 * @generated SignedSource<<efb69f1da289cc30325feaf0854ebefb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type useVFolderInvitationsRejectMutation$variables = {
  id: string;
};
export type useVFolderInvitationsRejectMutation$data = {
  readonly rejectEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type useVFolderInvitationsRejectMutation = {
  response: useVFolderInvitationsRejectMutation$data;
  variables: useVFolderInvitationsRejectMutation$variables;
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
    "name": "rejectEntityShare",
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
    "name": "useVFolderInvitationsRejectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useVFolderInvitationsRejectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1ecf7503c7dd4776f5ca23b2c3f93da8",
    "id": null,
    "metadata": {},
    "name": "useVFolderInvitationsRejectMutation",
    "operationKind": "mutation",
    "text": "mutation useVFolderInvitationsRejectMutation(\n  $id: UUID!\n) {\n  rejectEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "b57d6edbc814752e675e75581f17597d";

export default node;
