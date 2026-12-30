/**
 * @generated SignedSource<<719d4b45b67b9c86dd26e05ead51f31e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupDomainListQuery$variables = {
  id: string;
  limit: number;
  offset: number;
};
export type IngressGroupDomainListQuery$data = {
  readonly ingressGatewayGroup: {
    readonly domains: {
      readonly items: ReadonlyArray<{
        readonly domainId: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type IngressGroupDomainListQuery = {
  response: IngressGroupDomainListQuery$data;
  variables: IngressGroupDomainListQuery$variables;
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
  "concreteType": "DomainIngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "domains",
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
      "concreteType": "DomainIngressGatewayGroup",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "domainId",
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
    "name": "IngressGroupDomainListQuery",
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
    "name": "IngressGroupDomainListQuery",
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
    "cacheID": "0fc357c4ca45da6b5bc6c62ed717baa5",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDomainListQuery",
    "operationKind": "query",
    "text": "query IngressGroupDomainListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  ingressGatewayGroup(id: $id) {\n    domains(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        domainId\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1f54e50d0b22b3d1fa490563ae3d98c4";

export default node;
