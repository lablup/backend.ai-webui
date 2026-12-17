/**
 * @generated SignedSource<<bc50374c49bd1e4f9fab74f130b751ca>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { Result } from "relay-runtime";
export type UsersPanelProjectQuery$variables = {
  projectId: string;
};
export type UsersPanelProjectQuery$data = {
  readonly active: Result<{
    readonly totalCount: number;
  }, unknown>;
  readonly adminRoles: Result<{
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
      readonly users: {
        readonly totalCount: number;
      };
    }>;
  }, unknown>;
  readonly inactive: Result<{
    readonly totalCount: number;
  }, unknown>;
};
export type UsersPanelProjectQuery = {
  response: UsersPanelProjectQuery$data;
  variables: UsersPanelProjectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v2 = {
  "fields": [
    {
      "items": [
        {
          "kind": "Variable",
          "name": "projectIds.0",
          "variableName": "projectId"
        }
      ],
      "kind": "ListValue",
      "name": "projectIds"
    }
  ],
  "kind": "ObjectValue",
  "name": "scope"
},
v3 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v4 = {
  "alias": "active",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isActive": true
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "UserPage",
  "kind": "LinkedField",
  "name": "scopedUsers",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
},
v5 = {
  "alias": "inactive",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isActive": false
      }
    },
    (v1/*: any*/),
    (v2/*: any*/)
  ],
  "concreteType": "UserPage",
  "kind": "LinkedField",
  "name": "scopedUsers",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": null
},
v6 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "permissions": {
        "some": {
          "entityType": {
            "iEquals": "scope_admin"
          }
        }
      },
      "state": {
        "equals": "READY"
      }
    }
  },
  {
    "kind": "Literal",
    "name": "limit",
    "value": 5
  },
  (v2/*: any*/)
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": [
    (v1/*: any*/)
  ],
  "concreteType": "RoleUserPage",
  "kind": "LinkedField",
  "name": "users",
  "plural": false,
  "selections": (v3/*: any*/),
  "storageKey": "users(limit:1)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "UsersPanelProjectQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": (v4/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": (v5/*: any*/),
        "to": "RESULT"
      },
      {
        "kind": "CatchField",
        "field": {
          "alias": "adminRoles",
          "args": (v6/*: any*/),
          "concreteType": "RolePage",
          "kind": "LinkedField",
          "name": "scopedRoles",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "Role",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                (v7/*: any*/),
                (v8/*: any*/),
                (v9/*: any*/)
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "UsersPanelProjectQuery",
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/),
      {
        "alias": "adminRoles",
        "args": (v6/*: any*/),
        "concreteType": "RolePage",
        "kind": "LinkedField",
        "name": "scopedRoles",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Role",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e449c71f70c1cbe34ad720d646b07994",
    "id": null,
    "metadata": {},
    "name": "UsersPanelProjectQuery",
    "operationKind": "query",
    "text": "query UsersPanelProjectQuery(\n  $projectId: UUID!\n) {\n  active: scopedUsers(scope: {projectIds: [$projectId]}, filter: {isActive: true}, limit: 1) {\n    totalCount\n  }\n  inactive: scopedUsers(scope: {projectIds: [$projectId]}, filter: {isActive: false}, limit: 1) {\n    totalCount\n  }\n  adminRoles: scopedRoles(scope: {projectIds: [$projectId]}, filter: {state: {equals: READY}, permissions: {some: {entityType: {iEquals: \"scope_admin\"}}}}, limit: 5) {\n    items {\n      entityId\n      name\n      users(limit: 1) {\n        totalCount\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3f9720c172430576d4f7ddcaca8de345";

export default node;
