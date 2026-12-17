/**
 * @generated SignedSource<<5488e674e2cff4ebfb8156a47e76f718>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type FolderCreateModalPermissionQuery$variables = {
  projectId: string;
};
export type FolderCreateModalPermissionQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type FolderCreateModalPermissionQuery = {
  response: FolderCreateModalPermissionQuery$data;
  variables: FolderCreateModalPermissionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "fields": [
          {
            "items": [
              {
                "fields": [
                  {
                    "kind": "Literal",
                    "name": "entityType",
                    "value": "vfolder"
                  },
                  {
                    "kind": "Variable",
                    "name": "scopeId",
                    "variableName": "projectId"
                  },
                  {
                    "kind": "Literal",
                    "name": "scopeType",
                    "value": "project"
                  }
                ],
                "kind": "ObjectValue",
                "name": "items.0"
              }
            ],
            "kind": "ListValue",
            "name": "items"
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
    "name": "FolderCreateModalPermissionQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "FolderCreateModalPermissionQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9daadaba3410a3a0b40c7d1c4ea4259d",
    "id": null,
    "metadata": {},
    "name": "FolderCreateModalPermissionQuery",
    "operationKind": "query",
    "text": "query FolderCreateModalPermissionQuery(\n  $projectId: UUID!\n) {\n  myHeldPermissions(input: {items: [{scopeType: \"project\", scopeId: $projectId, entityType: \"vfolder\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "cfd3df0b040dc9ac76606d6f429e5263";

export default node;
