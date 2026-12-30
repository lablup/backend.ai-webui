/**
 * @generated SignedSource<<4e999e97d24501ccd2c4156f1ac8be42>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type IngressGatewayGroupProjectListNameQuery$variables = {
  ids: ReadonlyArray<string>;
  limit: number;
  skip: boolean;
};
export type IngressGatewayGroupProjectListNameQuery$data = {
  readonly adminProjects?: {
    readonly items: ReadonlyArray<{
      readonly domain: {
        readonly name: string;
      } | null | undefined;
      readonly domainId: string;
      readonly entityId: string;
      readonly name: string;
      readonly state: ProjectState;
    }>;
  };
};
export type IngressGatewayGroupProjectListNameQuery = {
  response: IngressGatewayGroupProjectListNameQuery$data;
  variables: IngressGatewayGroupProjectListNameQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "skip"
  }
],
v1 = [
  {
    "fields": [
      {
        "fields": [
          {
            "kind": "Variable",
            "name": "in",
            "variableName": "ids"
          }
        ],
        "kind": "ObjectValue",
        "name": "entityId"
      },
      {
        "kind": "Literal",
        "name": "state",
        "value": {
          "in": [
            "READY",
            "DELETED",
            "PURGING"
          ]
        }
      }
    ],
    "kind": "ObjectValue",
    "name": "filter"
  },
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
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "domainId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGatewayGroupProjectListNameQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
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
                  (v2/*: any*/),
                  (v3/*: any*/),
                  (v4/*: any*/),
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/)
                    ],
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
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGatewayGroupProjectListNameQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v1/*: any*/),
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
                  (v2/*: any*/),
                  (v3/*: any*/),
                  (v4/*: any*/),
                  (v5/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Domain",
                    "kind": "LinkedField",
                    "name": "domain",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/),
                      (v6/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v6/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ]
      }
    ]
  },
  "params": {
    "cacheID": "de23ca6fb4ea4446b764043a7efb9e7c",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupProjectListNameQuery",
    "operationKind": "query",
    "text": "query IngressGatewayGroupProjectListNameQuery(\n  $ids: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  adminProjects(filter: {entityId: {in: $ids}, state: {in: [READY, DELETED, PURGING]}}, limit: $limit) @skip(if: $skip) {\n    items {\n      entityId\n      name\n      state\n      domainId\n      domain {\n        name\n        id\n      }\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "cd12e72cc157ef6cb824a9135cb37cb7";

export default node;
