/**
 * @generated SignedSource<<d9fa1d1a0528360d202bc2c9cbdb85e9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectResourceGroupNameSelectDefaultQuery$variables = {
  projectId: string;
  skip: boolean;
};
export type ProjectResourceGroupNameSelectDefaultQuery$data = {
  readonly project?: {
    readonly defaults: {
      readonly items: ReadonlyArray<{
        readonly name: string;
      }>;
    };
    readonly firsts: {
      readonly items: ReadonlyArray<{
        readonly name: string;
      }>;
    };
  } | null | undefined;
};
export type ProjectResourceGroupNameSelectDefaultQuery = {
  response: ProjectResourceGroupNameSelectDefaultQuery$data;
  variables: ProjectResourceGroupNameSelectDefaultQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v2 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v3 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isDefault": true
    }
  },
  (v2/*: any*/)
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/)
    ],
    "storageKey": null
  }
],
v6 = [
  (v2/*: any*/),
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "name": "ASC"
      }
    ]
  }
],
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v8 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "ResourceGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
      (v7/*: any*/)
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": "defaults",
                "args": (v3/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v5/*: any*/),
                "storageKey": "usableResourceGroups(filter:{\"isDefault\":true},limit:1)"
              },
              {
                "alias": "firsts",
                "args": (v6/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v5/*: any*/),
                "storageKey": "usableResourceGroups(limit:1,orderBy:[{\"name\":\"ASC\"}])"
              }
            ],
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
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              {
                "alias": "defaults",
                "args": (v3/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v8/*: any*/),
                "storageKey": "usableResourceGroups(filter:{\"isDefault\":true},limit:1)"
              },
              {
                "alias": "firsts",
                "args": (v6/*: any*/),
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "usableResourceGroups",
                "plural": false,
                "selections": (v8/*: any*/),
                "storageKey": "usableResourceGroups(limit:1,orderBy:[{\"name\":\"ASC\"}])"
              },
              (v7/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "242b4d8a3b200c744f82720e374bac5b",
    "id": null,
    "metadata": {},
    "name": "ProjectResourceGroupNameSelectDefaultQuery",
    "operationKind": "query",
    "text": "query ProjectResourceGroupNameSelectDefaultQuery(\n  $projectId: UUID!\n  $skip: Boolean!\n) {\n  project(id: $projectId) @skip(if: $skip) {\n    defaults: usableResourceGroups(filter: {isDefault: true}, limit: 1) {\n      items {\n        name\n        id\n      }\n    }\n    firsts: usableResourceGroups(orderBy: [{name: ASC}], limit: 1) {\n      items {\n        name\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "9cbf3bb86ec5254bc58a2f3e65db08e4";

export default node;
