/**
 * @generated SignedSource<<f6e1fa5a65d33ab6491e47b18b41594d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RolePresetPermissionTableQuery$variables = {
  rolePresetId: string;
};
export type RolePresetPermissionTableQuery$data = {
  readonly rolePreset: {
    readonly page0: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
    readonly page1: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
    readonly page2: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
    readonly page3: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
    readonly page4: {
      readonly items: ReadonlyArray<{
        readonly entityType: string;
        readonly fieldId: string;
        readonly id: string;
        readonly permission: PermissionBit;
      }>;
    };
    readonly permissionCount: {
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type RolePresetPermissionTableQuery = {
  response: RolePresetPermissionTableQuery$data;
  variables: RolePresetPermissionTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "rolePresetId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "rolePresetId"
  }
],
v2 = {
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
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = [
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
v6 = {
  "alias": "page0",
  "args": [
    (v3/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 0
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "permissionPresets(limit:100,offset:0)"
},
v7 = {
  "alias": "page1",
  "args": [
    (v3/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 100
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "permissionPresets(limit:100,offset:100)"
},
v8 = {
  "alias": "page2",
  "args": [
    (v3/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 200
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "permissionPresets(limit:100,offset:200)"
},
v9 = {
  "alias": "page3",
  "args": [
    (v3/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 300
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "permissionPresets(limit:100,offset:300)"
},
v10 = {
  "alias": "page4",
  "args": [
    (v3/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 400
    }
  ],
  "concreteType": "RolePermissionPresetPage",
  "kind": "LinkedField",
  "name": "permissionPresets",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "permissionPresets(limit:100,offset:400)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RolePresetPermissionTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RolePreset",
        "kind": "LinkedField",
        "name": "rolePreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RolePresetPermissionTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "RolePreset",
        "kind": "LinkedField",
        "name": "rolePreset",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "bd6014ae34736a55fb9d6fa328f2565e",
    "id": null,
    "metadata": {},
    "name": "RolePresetPermissionTableQuery",
    "operationKind": "query",
    "text": "query RolePresetPermissionTableQuery(\n  $rolePresetId: UUID!\n) {\n  rolePreset(id: $rolePresetId) {\n    permissionCount: permissionPresets {\n      totalCount\n    }\n    page0: permissionPresets(limit: 100, offset: 0) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page1: permissionPresets(limit: 100, offset: 100) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page2: permissionPresets(limit: 100, offset: 200) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page3: permissionPresets(limit: 100, offset: 300) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page4: permissionPresets(limit: 100, offset: 400) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "40cdf770f13fcbb6203ec020a36a4bc9";

export default node;
