/**
 * @generated SignedSource<<653b8870f61f93cfbeecb7e4d9eb4044>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type OrderDirection = "ASC" | "DESC" | "%future added value";
export type IngressFrontendOrderBy = {
  createdAt?: OrderDirection | null | undefined;
  port?: OrderDirection | null | undefined;
  state?: OrderDirection | null | undefined;
  subdomain?: OrderDirection | null | undefined;
};
export type DeploymentAddressTableQuery$variables = {
  deploymentId: string;
  limit: number;
  offset: number;
  orderBy?: ReadonlyArray<IngressFrontendOrderBy> | null | undefined;
};
export type DeploymentAddressTableQuery$data = {
  readonly deployment: {
    readonly all: {
      readonly totalCount: number;
    };
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly failureReason: string | null | undefined;
        readonly fieldId: string;
        readonly ingress: {
          readonly accessTokens: {
            readonly totalCount: number;
          };
        } | null | undefined;
        readonly ingressGatewayGroupName: string;
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly state: IngressFrontendState;
        readonly targetPort: number | null | undefined;
        readonly url: string | null | undefined;
      }>;
      readonly totalCount: number;
    };
    readonly settling: {
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type DeploymentAddressTableQuery = {
  response: DeploymentAddressTableQuery$data;
  variables: DeploymentAddressTableQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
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
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "orderBy"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "deploymentId"
  }
],
v2 = [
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
    "kind": "Variable",
    "name": "orderBy",
    "variableName": "orderBy"
  }
],
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetPort",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupName",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "failureReason",
  "storageKey": null
},
v11 = [
  (v3/*: any*/)
],
v12 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 1
    }
  ],
  "concreteType": "IngressAccessTokenPage",
  "kind": "LinkedField",
  "name": "accessTokens",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": "accessTokens(limit:1)"
},
v13 = {
  "alias": "all",
  "args": null,
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": null
},
v14 = {
  "alias": "settling",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "in": [
            "PENDING",
            "RELEASING"
          ]
        }
      }
    }
  ],
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": (v11/*: any*/),
  "storageKey": "ingressFrontends(filter:{\"state\":{\"in\":[\"PENDING\",\"RELEASING\"]}})"
},
v15 = {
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
    "name": "DeploymentAddressTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "IngressFrontendPage",
            "kind": "LinkedField",
            "name": "ingressFrontends",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressFrontend",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v10/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Ingress",
                    "kind": "LinkedField",
                    "name": "ingress",
                    "plural": false,
                    "selections": [
                      (v12/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v13/*: any*/),
          (v14/*: any*/)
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
    "name": "DeploymentAddressTableQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": (v2/*: any*/),
            "concreteType": "IngressFrontendPage",
            "kind": "LinkedField",
            "name": "ingressFrontends",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "IngressFrontend",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v4/*: any*/),
                  (v5/*: any*/),
                  (v6/*: any*/),
                  (v7/*: any*/),
                  (v8/*: any*/),
                  (v9/*: any*/),
                  (v10/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Ingress",
                    "kind": "LinkedField",
                    "name": "ingress",
                    "plural": false,
                    "selections": [
                      (v12/*: any*/),
                      (v15/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v13/*: any*/),
          (v14/*: any*/),
          (v15/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e49e5f1aec477ae92c0cfb9c9de5cae7",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressTableQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressTableQuery(\n  $deploymentId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [IngressFrontendOrderBy!]\n) {\n  deployment(id: $deploymentId) {\n    ingressFrontends(limit: $limit, offset: $offset, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        targetPort\n        ingressGatewayGroupName\n        ingressGatewayGroupPurpose\n        url\n        state\n        failureReason\n        ingress {\n          accessTokens(limit: 1) {\n            totalCount\n          }\n          id\n        }\n      }\n    }\n    all: ingressFrontends {\n      totalCount\n    }\n    settling: ingressFrontends(filter: {state: {in: [PENDING, RELEASING]}}) {\n      totalCount\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "84f29e458696a8604eb98aac34ef6619";

export default node;
