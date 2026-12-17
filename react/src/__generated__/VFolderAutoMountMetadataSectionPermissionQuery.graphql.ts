/**
 * @generated SignedSource<<6cce5bbeeca985722f38c747cb80bab4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type VFolderAutoMountMetadataSectionPermissionQuery$variables = {
  scopeId: string;
  scopeType: string;
};
export type VFolderAutoMountMetadataSectionPermissionQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type VFolderAutoMountMetadataSectionPermissionQuery = {
  response: VFolderAutoMountMetadataSectionPermissionQuery$data;
  variables: VFolderAutoMountMetadataSectionPermissionQuery$variables;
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
    "name": "VFolderAutoMountMetadataSectionPermissionQuery",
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
    "name": "VFolderAutoMountMetadataSectionPermissionQuery",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "44c3e68eb3076d7a9332e9905fdf80bf",
    "id": null,
    "metadata": {},
    "name": "VFolderAutoMountMetadataSectionPermissionQuery",
    "operationKind": "query",
    "text": "query VFolderAutoMountMetadataSectionPermissionQuery(\n  $scopeType: String!\n  $scopeId: UUID!\n) {\n  myHeldPermissions(input: {items: [{scopeType: $scopeType, scopeId: $scopeId, entityType: \"vfolder_auto_mount\"}]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f7cd830a7dca45c11e0c570c5164cf5a";

export default node;
