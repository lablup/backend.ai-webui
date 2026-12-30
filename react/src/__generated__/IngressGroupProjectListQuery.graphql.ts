/**
 * @generated SignedSource<<8cc761234149fdd75dcbe8e9dbfd7c48>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupProjectListQuery$variables = {
  id: string;
  limit: number;
  offset: number;
};
export type IngressGroupProjectListQuery$data = {
  readonly ingressGroup: {
    readonly projects: {
      readonly items: ReadonlyArray<{
        readonly projectId: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGroupProjectListQuery = {
  response: IngressGroupProjectListQuery$data;
  variables: IngressGroupProjectListQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "limit"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "offset"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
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
    }
  ],
  "concreteType": "ProjectIngressGroupPage",
  "kind": "LinkedField",
  "name": "projects",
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
      "concreteType": "ProjectIngressGroup",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "projectId",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGroupProjectListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
        "selections": [
          (v2/*: any*/)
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
    "name": "IngressGroupProjectListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGroup",
        "kind": "LinkedField",
        "name": "ingressGroup",
        "plural": false,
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
    ]
  },
  "params": {
    "cacheID": "b5099f83a922e1a054768b7516ae3e86",
    "id": null,
    "metadata": {},
    "name": "IngressGroupProjectListQuery",
    "operationKind": "query",
    "text": "query IngressGroupProjectListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  ingressGroup(id: $id) {\n    projects(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        projectId\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1739f8002217b2374a022a63f1765bcf";

export default node;
