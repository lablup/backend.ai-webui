/**
 * @generated SignedSource<<1448daa71d921327b4fbab00735a27cb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIProjectBulkEditModalStoriesQuery$variables = Record<PropertyKey, never>;
export type BAIProjectBulkEditModalStoriesQuery$data = {
  readonly adminProjects: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment">;
    }>;
  };
};
export type BAIProjectBulkEditModalStoriesQuery = {
  response: BAIProjectBulkEditModalStoriesQuery$data;
  variables: BAIProjectBulkEditModalStoriesQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 3
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIProjectBulkEditModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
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
              (v1/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIProjectBulkEditModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "adminProjects(limit:3)"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIProjectBulkEditModalStoriesQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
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
              (v1/*: any*/),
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
        "storageKey": "adminProjects(limit:3)"
      }
    ]
  },
  "params": {
    "cacheID": "fab57dea77842bdeb4b990950107d2c1",
    "id": null,
    "metadata": {},
    "name": "BAIProjectBulkEditModalStoriesQuery",
    "operationKind": "query",
    "text": "query BAIProjectBulkEditModalStoriesQuery {\n  adminProjects(limit: 3) {\n    items {\n      id\n      ...BAIProjectBulkEditModalFragment\n    }\n  }\n}\n\nfragment BAIProjectBulkEditModalFragment on Project {\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "fd45ef45e56009b1d529a6dd2b8d7e4b";

export default node;
