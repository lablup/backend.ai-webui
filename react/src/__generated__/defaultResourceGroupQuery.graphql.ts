/**
 * @generated SignedSource<<212a6d7a09564b61137bd55970edf04a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type defaultResourceGroupQuery$variables = {
  projectId: string;
  skip: boolean;
};
export type defaultResourceGroupQuery$data = {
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
export type defaultResourceGroupQuery = {
  response: defaultResourceGroupQuery$data;
  variables: defaultResourceGroupQuery$variables;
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
    "name": "defaultResourceGroupQuery",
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
    "name": "defaultResourceGroupQuery",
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
    "cacheID": "31b2a1b1ee503788021221ca54717dd7",
    "id": null,
    "metadata": {},
    "name": "defaultResourceGroupQuery",
    "operationKind": "query",
    "text": "query defaultResourceGroupQuery(\n  $projectId: UUID!\n  $skip: Boolean!\n) {\n  project(id: $projectId) @skip(if: $skip) {\n    defaults: usableResourceGroups(filter: {isDefault: true}, limit: 1) {\n      items {\n        name\n        id\n      }\n    }\n    firsts: usableResourceGroups(orderBy: [{name: ASC}], limit: 1) {\n      items {\n        name\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4df538c34e166b2f9268b546959dea69";

export default node;
