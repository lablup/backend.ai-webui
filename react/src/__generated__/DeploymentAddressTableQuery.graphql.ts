/**
 * @generated SignedSource<<24902879108f6e0e224e42b12a1ff38f>>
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
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "totalCount",
  "storageKey": null
},
v3 = {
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
      "kind": "Variable",
      "name": "orderBy",
      "variableName": "orderBy"
    }
  ],
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontend",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "fieldId",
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
          "kind": "ScalarField",
          "name": "ingressGatewayGroupName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressGatewayGroupPurpose",
          "storageKey": null
        },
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "failureReason",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v4 = [
  (v2/*: any*/)
],
v5 = {
  "alias": "all",
  "args": null,
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": (v4/*: any*/),
  "storageKey": null
},
v6 = {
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
  "selections": (v4/*: any*/),
  "storageKey": "ingressFrontends(filter:{\"state\":{\"in\":[\"PENDING\",\"RELEASING\"]}})"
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
          (v3/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/)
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
          (v3/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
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
    "cacheID": "ac0ac2101014d504e41c5cf2fdd5840d",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddressTableQuery",
    "operationKind": "query",
    "text": "query DeploymentAddressTableQuery(\n  $deploymentId: UUID!\n  $limit: Int!\n  $offset: Int!\n  $orderBy: [IngressFrontendOrderBy!]\n) {\n  deployment(id: $deploymentId) {\n    ingressFrontends(limit: $limit, offset: $offset, orderBy: $orderBy) {\n      totalCount\n      items {\n        fieldId\n        targetPort\n        ingressGatewayGroupName\n        ingressGatewayGroupPurpose\n        url\n        state\n        failureReason\n      }\n    }\n    all: ingressFrontends {\n      totalCount\n    }\n    settling: ingressFrontends(filter: {state: {in: [PENDING, RELEASING]}}) {\n      totalCount\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "32287ef04155b1479cc8e6aad6252070";

export default node;
