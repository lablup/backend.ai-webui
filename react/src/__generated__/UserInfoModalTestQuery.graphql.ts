/**
 * @generated SignedSource<<a7a291e512302e3f89fe6c998b70f6cd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UserInfoModalTestQuery$variables = Record<PropertyKey, never>;
export type UserInfoModalTestQuery$data = {
  readonly user_v2: {
    readonly " $fragmentSpreads": FragmentRefs<"UserInfoModalFragment">;
  } | null | undefined;
};
export type UserInfoModalTestQuery = {
  response: UserInfoModalTestQuery$data;
  variables: UserInfoModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "u1"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = [
  (v1/*: any*/),
  (v2/*: any*/)
],
v4 = {
  "enumValues": null,
  "nullable": true,
  "plural": false,
  "type": "String"
},
v5 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "ID"
},
v6 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "String"
},
v7 = {
  "enumValues": null,
  "nullable": false,
  "plural": false,
  "type": "Boolean"
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "UserInfoModalTestQuery",
    "selections": [
      {
        "alias": "user_v2",
        "args": (v0/*: any*/),
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "user",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "UserInfoModalFragment"
          }
        ],
        "storageKey": "user(id:\"u1\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "UserInfoModalTestQuery",
    "selections": [
      {
        "alias": "user_v2",
        "args": (v0/*: any*/),
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "user",
        "plural": false,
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
            "name": "description",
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
            "name": "desiredState",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "UserTotp",
            "kind": "LinkedField",
            "name": "totp",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "activated",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "UserPassword",
            "kind": "LinkedField",
            "name": "password",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "changeRequired",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourcePolicy",
            "kind": "LinkedField",
            "name": "resourcePolicy",
            "plural": false,
            "selections": [
              (v1/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "allowSudo",
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "StoragePolicy",
            "kind": "LinkedField",
            "name": "storagePolicy",
            "plural": false,
            "selections": (v3/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              }
            ],
            "concreteType": "ProjectPage",
            "kind": "LinkedField",
            "name": "projects",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Project",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v2/*: any*/),
                  (v1/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "projects(limit:100)"
          },
          (v2/*: any*/)
        ],
        "storageKey": "user(id:\"u1\")"
      }
    ]
  },
  "params": {
    "cacheID": "565ea8a8dd8eb8771a8c1540f075d50e",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "user_v2": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "User"
        },
        "user_v2.description": (v4/*: any*/),
        "user_v2.desiredState": {
          "enumValues": [
            "PURGED"
          ],
          "nullable": true,
          "plural": false,
          "type": "UserDesiredState"
        },
        "user_v2.domain": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Domain"
        },
        "user_v2.domain.id": (v5/*: any*/),
        "user_v2.domain.name": (v6/*: any*/),
        "user_v2.email": (v6/*: any*/),
        "user_v2.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "user_v2.fullName": (v4/*: any*/),
        "user_v2.id": (v5/*: any*/),
        "user_v2.isActive": (v7/*: any*/),
        "user_v2.password": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UserPassword"
        },
        "user_v2.password.changeRequired": (v7/*: any*/),
        "user_v2.projects": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ProjectPage"
        },
        "user_v2.projects.items": {
          "enumValues": null,
          "nullable": false,
          "plural": true,
          "type": "Project"
        },
        "user_v2.projects.items.id": (v5/*: any*/),
        "user_v2.projects.items.name": (v6/*: any*/),
        "user_v2.resourcePolicy": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "ResourcePolicy"
        },
        "user_v2.resourcePolicy.allowSudo": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Boolean"
        },
        "user_v2.resourcePolicy.id": (v5/*: any*/),
        "user_v2.resourcePolicy.name": (v6/*: any*/),
        "user_v2.role": {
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
        "user_v2.state": {
          "enumValues": [
            "READY",
            "DELETED",
            "PURGING"
          ],
          "nullable": false,
          "plural": false,
          "type": "UserState"
        },
        "user_v2.storagePolicy": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "StoragePolicy"
        },
        "user_v2.storagePolicy.id": (v5/*: any*/),
        "user_v2.storagePolicy.name": (v6/*: any*/),
        "user_v2.totp": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UserTotp"
        },
        "user_v2.totp.activated": (v7/*: any*/),
        "user_v2.username": (v6/*: any*/)
      }
    },
    "name": "UserInfoModalTestQuery",
    "operationKind": "query",
    "text": "query UserInfoModalTestQuery {\n  user_v2: user(id: \"u1\") {\n    ...UserInfoModalFragment\n    id\n  }\n}\n\nfragment UserInfoModalFragment on User {\n  entityId\n  email\n  username\n  fullName\n  description\n  role\n  isActive\n  state\n  desiredState\n  totp {\n    activated\n  }\n  password {\n    changeRequired\n  }\n  domain {\n    name\n    id\n  }\n  resourcePolicy {\n    name\n    allowSudo\n    id\n  }\n  storagePolicy {\n    name\n    id\n  }\n  projects(limit: 100) {\n    items {\n      id\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "db2cdf20dbb27bc6dce4cd961a8c4269";

export default node;
