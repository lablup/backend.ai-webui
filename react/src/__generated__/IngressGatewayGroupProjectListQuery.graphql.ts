/**
 * @generated SignedSource<<5bbf17c3aaeaa6d35c06b5cc3dd44e65>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupProjectListQuery$variables = {
  id: string;
  limit: number;
  offset: number;
};
export type IngressGatewayGroupProjectListQuery$data = {
  readonly ingressGatewayGroup: {
    readonly projects: {
      readonly items: ReadonlyArray<{
        readonly projectId: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGatewayGroupProjectListQuery = {
  response: IngressGatewayGroupProjectListQuery$data;
  variables: IngressGatewayGroupProjectListQuery$variables;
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
  "concreteType": "ProjectIngressGatewayGroupPage",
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
      "concreteType": "ProjectIngressGatewayGroup",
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
    "name": "IngressGatewayGroupProjectListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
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
    "name": "IngressGatewayGroupProjectListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "IngressGatewayGroup",
        "kind": "LinkedField",
        "name": "ingressGatewayGroup",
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
    "cacheID": "4145e90072b56229d784e2299c263e97",
    "id": null,
    "metadata": {},
    "name": "IngressGatewayGroupProjectListQuery",
    "operationKind": "query",
    "text": "query IngressGatewayGroupProjectListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  ingressGatewayGroup(id: $id) {\n    projects(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        projectId\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "b95c68e0a840b204ff8e67b870f63c6f";

export default node;
