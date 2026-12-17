/**
 * @generated SignedSource<<52ab1df04bae2242c07e2b5a5a7d635f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type BAIAdminProjectSelectValueQuery$variables = {
  projectIds: ReadonlyArray<string>;
  skipSelected: boolean;
};
export type BAIAdminProjectSelectValueQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    }>;
  };
};
export type BAIAdminProjectSelectValueQuery = {
  response: BAIAdminProjectSelectValueQuery$data;
  variables: BAIAdminProjectSelectValueQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectIds"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skipSelected"
  }
],
v1 = [
  {
    "condition": "skipSelected",
    "kind": "Condition",
    "passingValue": false,
    "selections": [
      {
        "alias": null,
        "args": [
          {
            "fields": [
              {
                "fields": [
                  {
                    "kind": "Variable",
                    "name": "in",
                    "variableName": "projectIds"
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
            "kind": "Literal",
            "name": "limit",
            "value": 100
          }
        ],
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "adminProjects",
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
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "id",
                "storageKey": null
              },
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
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIAdminProjectSelectValueQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIAdminProjectSelectValueQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ecd0b6da83dfb49d3f288b3531b0aea5",
    "id": null,
    "metadata": {},
    "name": "BAIAdminProjectSelectValueQuery",
    "operationKind": "query",
    "text": "query BAIAdminProjectSelectValueQuery(\n  $projectIds: [UUID!]!\n  $skipSelected: Boolean!\n) {\n  adminProjects(filter: {entityId: {in: $projectIds}}, limit: 100) @skip(if: $skipSelected) {\n    items {\n      id\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3f0c147003de93aecad94a0d6b7c2a50";

export default node;
