/**
 * @generated SignedSource<<7f9bbd702f7abce8d6e1560ad33e6a00>>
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
export type SharedFolderPermissionInfoModalV2ProjectLeaversQuery$variables = {
  projectScope: HeldPermissionQueryInput;
};
export type SharedFolderPermissionInfoModalV2ProjectLeaversQuery$data = {
  readonly myHeldPermissions: {
    readonly items: ReadonlyArray<{
      readonly permissions: ReadonlyArray<PermissionBit>;
    }>;
  };
};
export type SharedFolderPermissionInfoModalV2ProjectLeaversQuery = {
  response: SharedFolderPermissionInfoModalV2ProjectLeaversQuery$data;
  variables: SharedFolderPermissionInfoModalV2ProjectLeaversQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectScope"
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
                "kind": "Variable",
                "name": "items.0",
                "variableName": "projectScope"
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
    "name": "SharedFolderPermissionInfoModalV2ProjectLeaversQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SharedFolderPermissionInfoModalV2ProjectLeaversQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ff3c72ab6d1df557b05744f99f481ef4",
    "id": null,
    "metadata": {},
    "name": "SharedFolderPermissionInfoModalV2ProjectLeaversQuery",
    "operationKind": "query",
    "text": "query SharedFolderPermissionInfoModalV2ProjectLeaversQuery(\n  $projectScope: HeldPermissionQueryInput!\n) {\n  myHeldPermissions(input: {items: [$projectScope]}) {\n    items {\n      permissions\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "829c2347ab1330be4de15ca4f5087a1e";

export default node;
