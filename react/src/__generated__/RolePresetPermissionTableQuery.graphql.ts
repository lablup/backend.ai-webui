/**
 * @generated SignedSource<<5feef2c483f2bcc0c5dab77ccd1ccdf6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RolePresetPermissionTableQuery$variables = {
  permissionLimit?: number | null | undefined;
  rolePresetId: string;
};
export type RolePresetPermissionTableQuery$data = {
  readonly rolePreset: {
    readonly permissionCount: {
      readonly totalCount: number;
    };
    readonly permissionPresets: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
  } | null | undefined;
};
export type RolePresetPermissionTableQuery = {
  response: RolePresetPermissionTableQuery$data;
  variables: RolePresetPermissionTableQuery$variables;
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
  "name": "rolePresetId"
},
v2 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "rolePresetId"
  }
],
v3 = {
  "alias": "permissionCount",
  "args": null,
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    }
  ],
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "permissionLimit"
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "RolePermissionPreset",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v4/*: any*/),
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
    "name": "RolePresetPermissionTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "RolePreset",
        "kind": "LinkedField",
        "name": "rolePreset",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v5/*: any*/)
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
    "name": "RolePresetPermissionTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "RolePreset",
        "kind": "LinkedField",
        "name": "rolePreset",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v5/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "96015c1beb99cfa50ae93e3d32b18afb",
    "id": null,
    "metadata": {},
    "name": "RolePresetPermissionTableQuery",
    "operationKind": "query",
    "text": "query RolePresetPermissionTableQuery(\n  $rolePresetId: UUID!\n  $permissionLimit: Int\n) {\n  rolePreset(id: $rolePresetId) {\n    permissionCount: permissionPresets {\n      totalCount\n    }\n    permissionPresets(limit: $permissionLimit) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "3eead9890a2acb026b19795e9609ef64";

export default node;
