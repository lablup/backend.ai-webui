/**
 * @generated SignedSource<<fc2d46ca68b7c83a3f2fcae520ac052b>>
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
  };
  readonly scopedUsers?: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
    }>;
  };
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
            "alias": null,
            "args": (v3/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "adminUsers",
            "plural": false,
            "selections": (v6/*: any*/),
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
            "selections": (v6/*: any*/),
            "storageKey": null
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
    "cacheID": "16e12bd75762012ed7d5f8ac6d6bba2b",
    "id": null,
    "metadata": {},
    "name": "ScopedAuditLogUserEmailsQuery",
    "operationKind": "query",
    "text": "query ScopedAuditLogUserEmailsQuery(\n  $ids: [UUID!]!\n  $projectScope: UserScope!\n  $readAdminUsers: Boolean!\n  $readScopedUsers: Boolean!\n) {\n  adminUsers(filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readAdminUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n  scopedUsers(scope: $projectScope, filter: {entityId: {in: $ids}}, limit: 100) @include(if: $readScopedUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "dd6949cd32768a70ea7df52afbfdd13b";

export default node;
