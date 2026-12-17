/**
 * @generated SignedSource<<96beb8b8f63d1fe0023bb02fcf46eaf9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type EntityShareStatus = "ACCEPTED" | "CANCELED" | "PENDING" | "REJECTED" | "REVOKED" | "%future added value";
export type useVFolderInvitationsAcceptMutation$variables = {
  id: string;
};
export type useVFolderInvitationsAcceptMutation$data = {
  readonly acceptEntityShare: {
    readonly id: string;
    readonly status: EntityShareStatus;
  };
};
export type useVFolderInvitationsAcceptMutation = {
  response: useVFolderInvitationsAcceptMutation$data;
  variables: useVFolderInvitationsAcceptMutation$variables;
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
    "name": "acceptEntityShare",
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
    "name": "useVFolderInvitationsAcceptMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useVFolderInvitationsAcceptMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "3e1071aecdf36acef0f2e7209e75c9db",
    "id": null,
    "metadata": {},
    "name": "useVFolderInvitationsAcceptMutation",
    "operationKind": "mutation",
    "text": "mutation useVFolderInvitationsAcceptMutation(\n  $id: UUID!\n) {\n  acceptEntityShare(id: $id) {\n    id\n    status\n  }\n}\n"
  }
};
})();

(node as any).hash = "dafa464a2d7baee589b027163d619c7f";

export default node;
