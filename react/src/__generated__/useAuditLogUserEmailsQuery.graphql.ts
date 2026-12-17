/**
 * @generated SignedSource<<d62a9489c6cfa63e6bea42f880d851ec>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useAuditLogUserEmailsQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  readAdminUsers: boolean;
  readMine: boolean;
};
export type useAuditLogUserEmailsQuery$data = {
  readonly adminUsers?: {
    readonly items: ReadonlyArray<{
      readonly email: string;
      readonly entityId: string;
    }>;
  } | null | undefined;
  readonly myUser?: {
    readonly email: string;
    readonly entityId: string;
  } | null | undefined;
};
export type useAuditLogUserEmailsQuery = {
  response: useAuditLogUserEmailsQuery$data;
  variables: useAuditLogUserEmailsQuery$variables;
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
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "readAdminUsers"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "readMine"
  }
],
v1 = [
  {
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
  {
    "kind": "Variable",
    "name": "limit",
    "variableName": "limit"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v4 = [
  (v2/*: any*/),
  (v3/*: any*/)
],
v5 = [
  (v2/*: any*/),
  (v3/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "id",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useAuditLogUserEmailsQuery",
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
              "args": (v1/*: any*/),
              "concreteType": "UserPage",
              "kind": "LinkedField",
              "name": "adminUsers",
              "plural": false,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "User",
                  "kind": "LinkedField",
                  "name": "items",
                  "plural": true,
                  "selections": (v4/*: any*/),
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            "to": "NULL"
          }
        ]
      },
      {
        "condition": "readMine",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": null,
              "concreteType": "User",
              "kind": "LinkedField",
              "name": "myUser",
              "plural": false,
              "selections": (v4/*: any*/),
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
    "name": "useAuditLogUserEmailsQuery",
    "selections": [
      {
        "condition": "readAdminUsers",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "UserPage",
            "kind": "LinkedField",
            "name": "adminUsers",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": (v5/*: any*/),
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      },
      {
        "condition": "readMine",
        "kind": "Condition",
        "passingValue": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "myUser",
            "plural": false,
            "selections": (v5/*: any*/),
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "746ab8002359e539a3fcf8fcc8cb1880",
    "id": null,
    "metadata": {},
    "name": "useAuditLogUserEmailsQuery",
    "operationKind": "query",
    "text": "query useAuditLogUserEmailsQuery(\n  $ids: [UUID!]!\n  $limit: Int!\n  $readAdminUsers: Boolean!\n  $readMine: Boolean!\n) {\n  adminUsers(filter: {entityId: {in: $ids}}, limit: $limit) @include(if: $readAdminUsers) {\n    items {\n      entityId\n      email\n      id\n    }\n  }\n  myUser @include(if: $readMine) {\n    entityId\n    email\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4f4bdf9fae8cc89d1bb6cd55c02074e2";

export default node;
