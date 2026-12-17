/**
 * @generated SignedSource<<b5fd078eadd01f6e7a3bb99d0c9eb314>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type FolderCreateModalAutoMountPermissionQuery$variables = {
  scopeId: string;
  scopeType: string;
};
export type FolderCreateModalAutoMountPermissionQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type FolderCreateModalAutoMountPermissionQuery = {
  response: FolderCreateModalAutoMountPermissionQuery$data;
  variables: FolderCreateModalAutoMountPermissionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scopeId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "scopeType"
},
v2 = [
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
                    "value": "vfolder_auto_mount"
                  },
                  {
                    "kind": "Variable",
                    "name": "scopeId",
                    "variableName": "scopeId"
                  },
                  {
                    "kind": "Variable",
                    "name": "scopeType",
                    "variableName": "scopeType"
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "FolderCreateModalAutoMountPermissionQuery",
    "selections": (v2/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "FolderCreateModalAutoMountPermissionQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "78a6bf09970aadf5291ad2d63bcb0e5c",
    "id": null,
    "metadata": {},
    "name": "FolderCreateModalAutoMountPermissionQuery",
    "operationKind": "query",
    "text": "query FolderCreateModalAutoMountPermissionQuery(\n  $scopeType: String!\n  $scopeId: UUID!\n) {\n  myHeldPermissions(input: {items: [{scopeType: $scopeType, scopeId: $scopeId, entityType: \"vfolder_auto_mount\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "914d5553c3b203431df0fad33823726d";

export default node;
