/**
 * @generated SignedSource<<f323b5c2e41aff066f715772ad77ab90>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UserRole = "ADMIN" | "MONITOR" | "SUPERADMIN" | "USER" | "%future added value";
export type loginSessionAuthMyUserQuery$variables = {
  hasRecentProject: boolean;
  recentProjectName: string;
};
export type loginSessionAuthMyUserQuery$data = {
  readonly myAppConfigs: {
    readonly items: ReadonlyArray<{
      readonly name: string;
      readonly settings: unknown;
    }>;
  } | null | undefined;
  readonly myUser: {
    readonly defaultProject: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
      }>;
    };
    readonly domain: {
      readonly entityId: string;
      readonly name: string;
    } | null | undefined;
    readonly email: string;
    readonly entityId: string;
    readonly fallbackProject: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
      }>;
    };
    readonly fullName: string | null | undefined;
    readonly id: string;
    readonly recentProject?: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly id: string;
        readonly name: string;
      }>;
    };
    readonly role: UserRole;
  };
};
export type loginSessionAuthMyUserQuery = {
  response: loginSessionAuthMyUserQuery$data;
  variables: loginSessionAuthMyUserQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "hasRecentProject"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "recentProjectName"
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "email",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fullName",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "role",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v8 = {
  "equals": "READY"
},
v9 = {
  "notEquals": "MODEL_STORE"
},
v10 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v11 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "Project",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v2/*: any*/),
      (v3/*: any*/),
      (v7/*: any*/)
    ],
    "storageKey": null
  }
],
v12 = {
  "condition": "hasRecentProject",
  "kind": "Condition",
  "passingValue": true,
  "selections": [
    {
      "alias": "recentProject",
      "args": [
        {
          "fields": [
            {
              "fields": [
                {
                  "kind": "Variable",
                  "name": "equals",
                  "variableName": "recentProjectName"
                }
              ],
              "kind": "ObjectValue",
              "name": "name"
            },
            {
              "kind": "Literal",
              "name": "state",
              "value": (v8/*: any*/)
            },
            {
              "kind": "Literal",
              "name": "type",
              "value": (v9/*: any*/)
            }
          ],
          "kind": "ObjectValue",
          "name": "filter"
        },
        (v10/*: any*/)
      ],
      "concreteType": "ProjectPage",
      "kind": "LinkedField",
      "name": "projects",
      "plural": false,
      "selections": (v11/*: any*/),
      "storageKey": null
    }
  ]
},
v13 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v14 = {
  "alias": "defaultProject",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": (v8/*: any*/),
        "type": {
          "equals": "GENERAL"
        }
      }
    },
    (v10/*: any*/),
    (v13/*: any*/)
  ],
  "concreteType": "ProjectPage",
  "kind": "LinkedField",
  "name": "projects",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": "projects(filter:{\"state\":{\"equals\":\"READY\"},\"type\":{\"equals\":\"GENERAL\"}},limit:1,orderBy:[{\"name\":\"ASC\"}])"
},
v15 = {
  "alias": "fallbackProject",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": (v8/*: any*/),
        "type": (v9/*: any*/)
      }
    },
    (v10/*: any*/),
    (v13/*: any*/)
  ],
  "concreteType": "ProjectPage",
  "kind": "LinkedField",
  "name": "projects",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": "projects(filter:{\"state\":{\"equals\":\"READY\"},\"type\":{\"notEquals\":\"MODEL_STORE\"}},limit:1,orderBy:[{\"name\":\"ASC\"}])"
},
v16 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "input",
      "value": {
        "names": [
          "publicConfigByDomain",
          "domainConfig",
          "userConfig",
          "publicConfig"
        ]
      }
    }
  ],
  "concreteType": "AppConfigList",
  "kind": "LinkedField",
  "name": "myAppConfigs",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "AppConfig",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v7/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "settings",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "myAppConfigs(input:{\"names\":[\"publicConfigByDomain\",\"domainConfig\",\"userConfig\",\"publicConfig\"]})"
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "loginSessionAuthMyUserQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v7/*: any*/)
            ],
            "storageKey": null
          },
          (v12/*: any*/),
          (v14/*: any*/),
          (v15/*: any*/)
        ],
        "storageKey": null
      },
      {
        "kind": "CatchField",
        "field": (v16/*: any*/),
        "to": "NULL"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "loginSessionAuthMyUserQuery",
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "User",
        "kind": "LinkedField",
        "name": "myUser",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v7/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          (v12/*: any*/),
          (v14/*: any*/),
          (v15/*: any*/)
        ],
        "storageKey": null
      },
      (v16/*: any*/)
    ]
  },
  "params": {
    "cacheID": "83c67c85302fafa6eaef18c0bba09a05",
    "id": null,
    "metadata": {},
    "name": "loginSessionAuthMyUserQuery",
    "operationKind": "query",
    "text": "query loginSessionAuthMyUserQuery(\n  $recentProjectName: String!\n  $hasRecentProject: Boolean!\n) {\n  myUser {\n    id\n    entityId\n    email\n    fullName\n    role\n    domain {\n      entityId\n      name\n      id\n    }\n    recentProject: projects(filter: {state: {equals: READY}, type: {notEquals: MODEL_STORE}, name: {equals: $recentProjectName}}, limit: 1) @include(if: $hasRecentProject) {\n      items {\n        id\n        entityId\n        name\n      }\n    }\n    defaultProject: projects(filter: {state: {equals: READY}, type: {equals: GENERAL}}, orderBy: [{name: ASC}], limit: 1) {\n      items {\n        id\n        entityId\n        name\n      }\n    }\n    fallbackProject: projects(filter: {state: {equals: READY}, type: {notEquals: MODEL_STORE}}, orderBy: [{name: ASC}], limit: 1) {\n      items {\n        id\n        entityId\n        name\n      }\n    }\n  }\n  myAppConfigs(input: {names: [\"publicConfigByDomain\", \"domainConfig\", \"userConfig\", \"publicConfig\"]}) {\n    items {\n      name\n      settings\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "8a81c597d508e56273b537b73c0016f4";

export default node;
