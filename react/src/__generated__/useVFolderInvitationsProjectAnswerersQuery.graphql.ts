/**
 * @generated SignedSource<<d64b052311159a1878142b6a4aa7a86f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type HeldPermissionQueryInput = {
  entityType: string;
  scopeId: string;
  scopeType: string;
};
export type useVFolderInvitationsProjectAnswerersQuery$variables = {
  items: ReadonlyArray<HeldPermissionQueryInput>;
};
export type useVFolderInvitationsProjectAnswerersQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
      readonly scopeId: string;
    }>;
  };
};
export type useVFolderInvitationsProjectAnswerersQuery = {
  response: useVFolderInvitationsProjectAnswerersQuery$data;
  variables: useVFolderInvitationsProjectAnswerersQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "items"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "items",
            "variableName": "items"
          }
        ],
        "kind": "ObjectValue",
        "name": "input"
      }
    ],
    "concreteType": "MyHeldPermissionsPayload",
    "kind": "LinkedField",
    "name": "myHeldPermissions",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "HeldPermission",
        "kind": "LinkedField",
        "name": "items",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "scopeId",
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useVFolderInvitationsProjectAnswerersQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "useVFolderInvitationsProjectAnswerersQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "6b5cfe5c70e7ae61ebabdddbbf037191",
    "id": null,
    "metadata": {},
    "name": "useVFolderInvitationsProjectAnswerersQuery",
    "operationKind": "query",
    "text": "query useVFolderInvitationsProjectAnswerersQuery(\n  $items: [HeldPermissionQueryInput!]!\n) {\n  myHeldPermissions(input: {items: $items}) {\n    items {\n      scopeId\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f5e64f20db5b85bc87b06feb7e2c8d71";

export default node;
