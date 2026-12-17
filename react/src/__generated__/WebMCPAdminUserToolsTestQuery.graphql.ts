/**
 * @generated SignedSource<<cbd18a16814b1adf394e16fa599ef764>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPAdminUserToolsTestQuery$variables = Record<PropertyKey, never>;
export type WebMCPAdminUserToolsTestQuery$data = {
  readonly adminUsers: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"WebMCPAdminUserToolsFragment">;
    }>;
  };
};
export type WebMCPAdminUserToolsTestQuery = {
  response: WebMCPAdminUserToolsTestQuery$data;
  variables: WebMCPAdminUserToolsTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 10
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "name",
    "storageKey": null
  },
  (v1/*: any*/)
],
v3 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "DateTime"
},
v4 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "WebMCPAdminUserToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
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
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "WebMCPAdminUserToolsFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:10)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "WebMCPAdminUserToolsTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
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
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "entityId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "username",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "fullName",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "role",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "isActive",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "state",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "createdAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "updatedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourcePolicy",
                "kind": "LinkedField",
                "name": "resourcePolicy",
                "plural": false,
                "selections": (v2/*: any*/),
                "storageKey": null
              },
              (v1/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:10)"
      }
    ]
  },
  "params": {
    "cacheID": "ee6474cce57909c90aa879b30f214243",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "adminUsers": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UserPage"
        },
        "adminUsers.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "User"
        },
        "adminUsers.items.createdAt": (v3/*: any*/),
        "adminUsers.items.domain": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Domain"
        },
        "adminUsers.items.domain.id": (v4/*: any*/),
        "adminUsers.items.domain.name": (v5/*: any*/),
        "adminUsers.items.email": (v5/*: any*/),
        "adminUsers.items.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "adminUsers.items.fullName": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        },
        "adminUsers.items.id": (v4/*: any*/),
        "adminUsers.items.isActive": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "adminUsers.items.resourcePolicy": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourcePolicy"
        },
        "adminUsers.items.resourcePolicy.id": (v4/*: any*/),
        "adminUsers.items.resourcePolicy.name": (v5/*: any*/),
        "adminUsers.items.role": {
          "enumValues": [
            "SUPERADMIN",
            "ADMIN",
            "USER",
            "MONITOR"
          ],
          "nullable": false,
          "plural": false,
          "type": "UserRole"
        },
        "adminUsers.items.state": {
          "enumValues": [
            "READY",
            "DELETED",
            "PURGING"
          ],
          "nullable": false,
          "plural": false,
          "type": "UserState"
        },
        "adminUsers.items.updatedAt": (v3/*: any*/),
        "adminUsers.items.username": (v5/*: any*/)
      }
    },
    "name": "WebMCPAdminUserToolsTestQuery",
    "operationKind": "query",
    "text": "query WebMCPAdminUserToolsTestQuery {\n  adminUsers(limit: 10) {\n    items {\n      ...WebMCPAdminUserToolsFragment\n      id\n    }\n  }\n}\n\nfragment WebMCPAdminUserToolsFragment on User {\n  entityId\n  email\n  username\n  fullName\n  role\n  isActive\n  state\n  createdAt\n  updatedAt\n  domain {\n    name\n    id\n  }\n  resourcePolicy {\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "e7fa942674d2c14855cc736e7a0aa888";

export default node;
