/**
 * @generated SignedSource<<a77e13700539644bcdeb5f77107da5f6>>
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
  readonly ingressGroup: {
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
  "concreteType": "DomainIngressGroupPage",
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
      "concreteType": "DomainIngressGroup",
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
    "name": "IngressGroupDomainListQuery",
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
    "cacheID": "f6e12ceeafa4ca2943a827c020e25ba4",
    "id": null,
    "metadata": {},
    "name": "IngressGroupDomainListQuery",
    "operationKind": "query",
    "text": "query IngressGroupDomainListQuery(\n  $id: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  ingressGroup(id: $id) {\n    domains(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        domainId\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "8a746a3f64f1365b9974efbcee09b651";

export default node;
