/**
 * @generated SignedSource<<c0a0dc82fceca0578f88df61229416a5>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type RolePermissionSummaryTableQuery$variables = {
  roleId: string;
};
export type RolePermissionSummaryTableQuery$data = {
  readonly role: {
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
  } | null | undefined;
};
export type RolePermissionSummaryTableQuery = {
  response: RolePermissionSummaryTableQuery$data;
  variables: RolePermissionSummaryTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "roleId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "roleId"
  }
],
v2 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = [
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
v5 = {
  "alias": "page0",
  "args": [
    (v2/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 0
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": "permissions(limit:100,offset:0)"
},
v6 = {
  "alias": "page1",
  "args": [
    (v2/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 100
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": "permissions(limit:100,offset:100)"
},
v7 = {
  "alias": "page2",
  "args": [
    (v2/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 200
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": "permissions(limit:100,offset:200)"
},
v8 = {
  "alias": "page3",
  "args": [
    (v2/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 300
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": "permissions(limit:100,offset:300)"
},
v9 = {
  "alias": "page4",
  "args": [
    (v2/*: any*/),
    {
      "kind": "Literal",
      "name": "offset",
      "value": 400
    }
  ],
  "concreteType": "PermissionPage",
  "kind": "LinkedField",
  "name": "permissions",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": "permissions(limit:100,offset:400)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "RolePermissionSummaryTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/)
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
    "name": "RolePermissionSummaryTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Role",
        "kind": "LinkedField",
        "name": "role",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "56ec26fd269749a8b383377fb6f2d6ad",
    "id": null,
    "metadata": {},
    "name": "RolePermissionSummaryTableQuery",
    "operationKind": "query",
    "text": "query RolePermissionSummaryTableQuery(\n  $roleId: UUID!\n) {\n  role(id: $roleId) {\n    page0: permissions(limit: 100, offset: 0) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page1: permissions(limit: 100, offset: 100) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page2: permissions(limit: 100, offset: 200) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page3: permissions(limit: 100, offset: 300) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    page4: permissions(limit: 100, offset: 400) {\n      items {\n        id\n        fieldId\n        entityType\n        permission\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1c1d8193489ae112d5ccd2bac8f9b7b5";

export default node;
