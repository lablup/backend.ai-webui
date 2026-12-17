/**
 * @generated SignedSource<<de4364f183fa90d59496f4afc1dba135>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RolePermissionSummaryTableQuery$variables = {
  permissionLimit?: number | null | undefined;
  roleId: string;
};
export type RolePermissionSummaryTableQuery$data = {
  readonly role: {
    readonly permissions: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
  } | null | undefined;
};
export type RolePermissionSummaryTableQuery = {
  response: RolePermissionSummaryTableQuery$data;
  variables: RolePermissionSummaryTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "permissionLimit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "roleId"
},
v2 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "roleId"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "permissionLimit"
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Permission",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v3/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fieldId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "entityType",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "permission",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "RolePermissionSummaryTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ],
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
    "name": "RolePermissionSummaryTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v4/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "73c2daff790f7de932dcade0f14bb49e",
    "id": null,
    "metadata": {},
    "name": "RolePermissionSummaryTableQuery",
    "operationKind": "query",
    "text": "query RolePermissionSummaryTableQuery(\n  $roleId: UUID!\n  $permissionLimit: Int\n) {\n  role(id: $roleId) {\n    permissions(limit: $permissionLimit) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "27bf9564554523d946bb693770ae27ed";

export default node;
