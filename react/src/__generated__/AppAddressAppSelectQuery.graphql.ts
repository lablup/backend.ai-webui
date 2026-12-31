/**
 * @generated SignedSource<<26683ab9e25fbc77d8066c5e78418df2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type AppAddressAppSelectQuery$variables = {
  limit: number;
  offset: number;
  projectId: string;
};
export type AppAddressAppSelectQuery$data = {
  readonly project: {
    readonly ingresses: {
      readonly items: ReadonlyArray<{
        readonly appName: string | null | undefined;
        readonly entityId: string;
        readonly frontends: ReadonlyArray<{
          readonly state: IngressFrontendState;
          readonly url: string | null | undefined;
        }>;
        readonly id: string;
        readonly targetEntityId: string;
        readonly targetEntityType: string;
        readonly targetPort: number | null | undefined;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type AppAddressAppSelectQuery = {
  response: AppAddressAppSelectQuery$data;
  variables: AppAddressAppSelectQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "offset"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v3 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Variable",
      "name": "offset",
      "variableName": "offset"
    },
    {
      "kind": "Literal",
      "name": "orderBy",
      "value": [
        {
          "createdAt": "DESC"
        }
      ]
    }
  ],
  "concreteType": "IngressPage",
  "kind": "LinkedField",
  "name": "ingresses",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Ingress",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v4/*: any*/),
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
          "name": "targetEntityType",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetEntityId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "appName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "targetPort",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "IngressFrontend",
          "kind": "LinkedField",
          "name": "frontends",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "url",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "state",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressAppSelectQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v2/*: any*/),
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Operation",
    "name": "AppAddressAppSelectQuery",
    "selections": [
      {
        "alias": null,
        "args": (v3/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v5/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "1953f5a8e34017840a8dc85377e994dd",
    "id": null,
    "metadata": {},
    "name": "AppAddressAppSelectQuery",
    "operationKind": "query",
    "text": "query AppAddressAppSelectQuery(\n  $projectId: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  project(id: $projectId) {\n    ingresses(limit: $limit, offset: $offset, orderBy: [{createdAt: DESC}]) {\n      totalCount\n      items {\n        id\n        entityId\n        targetEntityType\n        targetEntityId\n        appName\n        targetPort\n        frontends {\n          url\n          state\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1f4c2cb238bcff69610bfb9eb4950535";

export default node;
