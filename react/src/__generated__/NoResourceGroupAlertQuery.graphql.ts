/**
 * @generated SignedSource<<8da9e44293eb71fa0d79f0861ef1a7a4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type NoResourceGroupAlertQuery$variables = {
  projectId: string;
  skip: boolean;
};
export type NoResourceGroupAlertQuery$data = {
  readonly project?: {
    readonly usableResourceGroups: {
      readonly items: ReadonlyArray<{
        readonly id: string;
      }>;
    };
  } | null | undefined;
};
export type NoResourceGroupAlertQuery = {
  response: NoResourceGroupAlertQuery$data;
  variables: NoResourceGroupAlertQuery$variables;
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
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    }
  ],
  "concreteType": "ResourceGroupPage",
  "kind": "LinkedField",
  "name": "usableResourceGroups",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v2/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "usableResourceGroups(limit:1)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "NoResourceGroupAlertQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "kind": "CatchField",
            "field": {
              "alias": null,
              "args": (v1/*: any*/),
              "concreteType": "Project",
              "kind": "LinkedField",
              "name": "project",
              "plural": false,
              "selections": [
                (v3/*: any*/)
              ],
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
    "name": "NoResourceGroupAlertQuery",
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
              (v3/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "69f9bddaa5464198faa7e11ba7db455f",
    "id": null,
    "metadata": {},
    "name": "NoResourceGroupAlertQuery",
    "operationKind": "query",
    "text": "query NoResourceGroupAlertQuery(\n  $projectId: UUID!\n  $skip: Boolean!\n) {\n  project(id: $projectId) @skip(if: $skip) {\n    usableResourceGroups(limit: 1) {\n      items {\n        id\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c1b237dddb4d985049d1de8cc62dd012";

export default node;
