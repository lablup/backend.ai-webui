/**
 * @generated SignedSource<<17ea452df719c09e40c19d3bb96863cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGroupProjectListAllowedDomainQuery$variables = {
  domainIds: ReadonlyArray<string>;
  id: string;
  limit: number;
  skip: boolean;
};
export type IngressGroupProjectListAllowedDomainQuery$data = {
  readonly ingressGatewayGroup?: {
    readonly domains: {
      readonly items: ReadonlyArray<{
        readonly domainId: string;
      }>;
    };
  } | null | undefined;
};
export type IngressGroupProjectListAllowedDomainQuery = {
  response: IngressGroupProjectListAllowedDomainQuery$data;
  variables: IngressGroupProjectListAllowedDomainQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "domainIds"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "id"
},
v2 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "limit"
},
v3 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "skip"
},
v4 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v5 = {
  "alias": null,
  "args": [
    {
      "fields": [
        {
          "fields": [
            {
              "kind": "Variable",
              "name": "in",
              "variableName": "domainIds"
            }
          ],
          "kind": "ObjectValue",
          "name": "domainId"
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
  "concreteType": "DomainIngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "domains",
  "plural": false,
  "selections": [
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
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "IngressGroupProjectListAllowedDomainQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "IngressGatewayGroup",
            "kind": "LinkedField",
            "name": "ingressGatewayGroup",
            "plural": false,
            "selections": [
              (v5/*: any*/)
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
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/),
      (v2/*: any*/),
      (v3/*: any*/)
    ],
    "kind": "Operation",
    "name": "IngressGroupProjectListAllowedDomainQuery",
    "selections": [
      {
        "condition": "skip",
        "kind": "Condition",
        "passingValue": false,
        "selections": [
          {
            "alias": null,
            "args": (v4/*: any*/),
            "concreteType": "IngressGatewayGroup",
            "kind": "LinkedField",
            "name": "ingressGatewayGroup",
            "plural": false,
            "selections": [
              (v5/*: any*/),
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
      }
    ]
  },
  "params": {
    "cacheID": "8426f035e57191ef1978cbc446fff786",
    "id": null,
    "metadata": {},
    "name": "IngressGroupProjectListAllowedDomainQuery",
    "operationKind": "query",
    "text": "query IngressGroupProjectListAllowedDomainQuery(\n  $id: UUID!\n  $domainIds: [UUID!]!\n  $limit: Int!\n  $skip: Boolean!\n) {\n  ingressGatewayGroup(id: $id) @skip(if: $skip) {\n    domains(filter: {domainId: {in: $domainIds}}, limit: $limit) {\n      items {\n        domainId\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "6b25ba8f109fd7f3ddb5815d018d5066";

export default node;
