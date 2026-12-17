/**
 * @generated SignedSource<<dbf26147e55bb0982d7b3e787317a151>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserScope = {
  domainIds?: ReadonlyArray<string> | null | undefined;
  projectIds?: ReadonlyArray<string> | null | undefined;
  roleIds?: ReadonlyArray<string> | null | undefined;
};
export type ScopedAuditLogUserEmailsQuery$variables = {
  ids: ReadonlyArray<string>;
  projectScope: UserScope;
  readAdminUsers: boolean;
  readScopedUsers: boolean;
};
export type ScopedAuditLogUserEmailsQuery$data = {
  readonly adminUsers?: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
    }>;
  } | null | undefined;
  readonly scopedUsers?: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
    }>;
  } | null | undefined;
};
export type ScopedAuditLogUserEmailsQuery = {
  response: ScopedAuditLogUserEmailsQuery$data;
  variables: ScopedAuditLogUserEmailsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectScope"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "readAdminUsers"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "readScopedUsers"
  }
],
v1 = {
  "fields": [
    {
      "fields": [
        {
          "kind": "Variable",
          "name": "in",
          "variableName": "ids"
        }
      ],
      "kind": "ObjectValue",
      "name": "entityId"
    }
  ],
  "kind": "ObjectValue",
  "name": "filter"
},
v2 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v3 = [
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v6 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/)
    ],
    "storageKey": null
  }
],
v7 = [
  (v1/*: any*/),
  (v2/*: any*/),
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "email": "ASC"
      }
    ]
  },
  {
    "kind": "Variable",
    "name": "scope",
    "variableName": "projectScope"
  }
],
v8 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
      (v5/*: any*/),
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ScopedAuditLogUserEmailsQuery",
    "selections": [
      {
        "condition": "readAdminUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v3/*: any*/),
              "concreteType": "UserPage",
              "kind": "LinkedField",
              "name": "adminUsers",
              "plural": false,
              "selections": (v6/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readScopedUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v7/*: any*/),
              "concreteType": "UserPage",
              "kind": "LinkedField",
              "name": "scopedUsers",
              "plural": false,
              "selections": (v6/*: any*/),
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ScopedAuditLogUserEmailsQuery",
    "selections": [
      {
        "condition": "readAdminUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "adminUsers",
            "plural": false,
            "selections": (v8/*: any*/),
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readScopedUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v7/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "scopedUsers",
            "plural": false,
            "selections": (v8/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "c63d1b0b8c0d2ec43b624efce3d38eb1",
    "id": null,
    "metadata": {},
    "name": "ScopedAuditLogUserEmailsQuery",
    "operationKind": "query",
    "text": "query ScopedAuditLogUserEmailsQuery(\n  $ids: [UUID!]!\n  $projectScope: UserScope!\n  $readAdminUsers: Boolean!\n  $readScopedUsers: Boolean!\n) {\n  adminUsers(filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readAdminUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n  scopedUsers(orderBy: [{email: ASC}], scope: $projectScope, filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readScopedUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a3d4fa8719c778b6e5d591b5612a7edb";

export default node;
