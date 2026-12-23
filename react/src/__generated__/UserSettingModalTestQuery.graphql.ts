/**
 * @generated SignedSource<<2ec607bdf6381a1b58accc40054583f6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UserSettingModalTestQuery$variables = Record<PropertyKey, never>;
export type UserSettingModalTestQuery$data = {
  readonly adminUsers: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"UserSettingModalFragment">;
    }>;
  };
};
export type UserSettingModalTestQuery = {
  response: UserSettingModalTestQuery$data;
  variables: UserSettingModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 1
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "UserSettingModalTestQuery",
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
                "name": "UserSettingModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:1)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "UserSettingModalTestQuery",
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
              (v1/*: any*/),
              (v2/*: any*/),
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
                "name": "emailVerified",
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
                "kind": "ScalarField",
                "name": "allowedClientIps",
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
                "kind": "ScalarField",
                "name": "domainId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "resourcePolicyId",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "UserContainer",
                "kind": "LinkedField",
                "name": "container",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "uid",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "mainGid",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              {
                "alias": "generalProjects",
                "args": [
                  {
                    "kind": "Literal",
                    "name": "filter",
                    "value": {
                      "type": {
                        "equals": "GENERAL"
                      }
                    }
                  },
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
                      (v1/*: any*/),
                      (v2/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "name",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "type",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "projects(filter:{\"type\":{\"equals\":\"GENERAL\"}},limit:100)"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminUsers(limit:1)"
      }
    ]
  },
  "params": {
    "cacheID": "25a4eadd642d940f6c4380ed66379648",
    "id": null,
    "metadata": {},
    "name": "UserSettingModalTestQuery",
    "operationKind": "query",
    "text": "query UserSettingModalTestQuery {\n  adminUsers(limit: 1) {\n    items {\n      ...UserSettingModalFragment\n      id\n    }\n  }\n}\n\nfragment UserSettingModalFragment on User {\n  id\n  entityId\n  email\n  username\n  fullName\n  description\n  role\n  isActive\n  emailVerified\n  password {\n    changeRequired\n  }\n  allowedClientIps\n  totp {\n    activated\n  }\n  domainId\n  resourcePolicyId\n  container {\n    uid\n    mainGid\n  }\n  generalProjects: projects(filter: {type: {equals: GENERAL}}, limit: 100) {\n    items {\n      id\n      entityId\n      name\n      type\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "5545fec9e893ef00f586344915a4df09";

export default node;
