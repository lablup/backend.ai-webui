/**
 * @generated SignedSource<<d1298915c1d2a70a537b8b0d6c5981a6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type CustomizedImageListProjectsQuery$variables = {
  limit: number;
};
export type CustomizedImageListProjectsQuery$data = {
  readonly myProjects: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
};
export type CustomizedImageListProjectsQuery = {
  response: CustomizedImageListProjectsQuery$data;
  variables: CustomizedImageListProjectsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  }
],
v1 = [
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "CustomizedImageListProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "myProjects",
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
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "CustomizedImageListProjectsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ProjectPage",
        "kind": "LinkedField",
        "name": "myProjects",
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
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "d9794bcff7480fcf33ccb4c46c0adc3a",
    "id": null,
    "metadata": {},
    "name": "CustomizedImageListProjectsQuery",
    "operationKind": "query",
    "text": "query CustomizedImageListProjectsQuery(\n  $limit: Int!\n) {\n  myProjects(limit: $limit) {\n    items {\n      entityId\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "152602dff0e59b72eb79b6e1df350518";

export default node;
