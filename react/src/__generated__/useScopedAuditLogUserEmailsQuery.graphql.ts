/**
 * @generated SignedSource<<71ba8cee1e19174e0aeec3f494f9d94a>>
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
export type useScopedAuditLogUserEmailsQuery$variables = {
  ids: ReadonlyArray<string>;
  readAdminUsers: boolean;
  readScopedUsers: boolean;
  userScope: UserScope;
};
export type useScopedAuditLogUserEmailsQuery$data = {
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
export type useScopedAuditLogUserEmailsQuery = {
  response: useScopedAuditLogUserEmailsQuery$data;
  variables: useScopedAuditLogUserEmailsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "ids"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readAdminUsers"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "readScopedUsers"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "userScope"
},
v4 = {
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
v5 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v6 = [
  (v4/*: any*/),
  (v5/*: any*/)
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
  "name": "email",
  "storageKey": null
},
v9 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v7/*: any*/),
      (v8/*: any*/)
    ],
    "storageKey": null
  }
],
v10 = [
  (v4/*: any*/),
  (v5/*: any*/),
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
    "variableName": "userScope"
  }
],
v11 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "User",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v7/*: any*/),
      (v8/*: any*/),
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "useScopedAuditLogUserEmailsQuery",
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
              "args": (v6/*: any*/),
              "concreteType": "UserPage",
              "kind": "LinkedField",
              "name": "adminUsers",
              "plural": false,
              "selections": (v9/*: any*/),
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
              "args": (v10/*: any*/),
              "concreteType": "UserPage",
              "kind": "LinkedField",
              "name": "scopedUsers",
              "plural": false,
              "selections": (v9/*: any*/),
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v3/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Operation",
    "name": "useScopedAuditLogUserEmailsQuery",
    "selections": [
      {
        "condition": "readAdminUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v6/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "adminUsers",
            "plural": false,
            "selections": (v11/*: any*/),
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
            "args": (v10/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "scopedUsers",
            "plural": false,
            "selections": (v11/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "e5242234f6e2f918c81a288468a0f710",
    "id": null,
    "metadata": {},
    "name": "useScopedAuditLogUserEmailsQuery",
    "operationKind": "query",
    "text": "query useScopedAuditLogUserEmailsQuery(\n  $ids: [UUID!]!\n  $userScope: UserScope!\n  $readAdminUsers: Boolean!\n  $readScopedUsers: Boolean!\n) {\n  adminUsers(filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readAdminUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n  scopedUsers(orderBy: [{email: ASC}], scope: $userScope, filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readScopedUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "992fd585df0ec79972d7a871f1c43003";

export default node;
