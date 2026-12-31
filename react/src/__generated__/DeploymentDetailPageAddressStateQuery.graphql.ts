/**
 * @generated SignedSource<<ea739bd58daa4df62d2239f98ac9867a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type DeploymentDetailPageAddressStateQuery$variables = {
  ids: ReadonlyArray<string>;
};
export type DeploymentDetailPageAddressStateQuery$data = {
  readonly nodes: ReadonlyArray<{
    readonly addresses?: {
      readonly items: ReadonlyArray<{
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly state: IngressFrontendState;
        readonly url: string | null | undefined;
      }>;
    };
    readonly currentRevisionId?: string | null | undefined;
    readonly desiredReplicaCount?: number | null | undefined;
    readonly desiredState?: DeploymentDesiredState;
    readonly id?: string;
    readonly replicaCount?: number;
    readonly runningReplicas?: {
      readonly totalCount: number;
    };
    readonly state?: DeploymentState;
    readonly targetRevisionId?: string | null | undefined;
    readonly url?: string | null | undefined;
  } | null | undefined>;
};
export type DeploymentDetailPageAddressStateQuery = {
  response: DeploymentDetailPageAddressStateQuery$data;
  variables: DeploymentDetailPageAddressStateQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "ids"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "ids",
    "variableName": "ids"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "currentRevisionId",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetRevisionId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "replicaCount",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredReplicaCount",
  "storageKey": null
},
v10 = {
  "alias": "runningReplicas",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "state": {
          "equals": "RUNNING"
        }
      }
    }
  ],
  "concreteType": "ReplicaPage",
  "kind": "LinkedField",
  "name": "replicas",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "totalCount",
      "storageKey": null
    }
  ],
  "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}})"
},
v11 = {
  "alias": "addresses",
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 100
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
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontend",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v7/*: any*/),
        (v3/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressGatewayGroupPurpose",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "ingressFrontends(limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentDetailPageAddressStateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "kind": "InlineFragment",
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/)
            ],
            "type": "Deployment",
            "abstractKey": null
          }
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
    "name": "DeploymentDetailPageAddressStateQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": null,
        "kind": "LinkedField",
        "name": "nodes",
        "plural": true,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "__typename",
            "storageKey": null
          },
          (v2/*: any*/),
          {
            "kind": "InlineFragment",
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              (v10/*: any*/),
              (v11/*: any*/)
            ],
            "type": "Deployment",
            "abstractKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "4bc5b26677f55961dc4e364f285e7356",
    "id": null,
    "metadata": {},
    "name": "DeploymentDetailPageAddressStateQuery",
    "operationKind": "query",
    "text": "query DeploymentDetailPageAddressStateQuery(\n  $ids: [ID!]!\n) {\n  nodes(ids: $ids) {\n    __typename\n    ... on Deployment {\n      id\n      state\n      desiredState\n      currentRevisionId\n      targetRevisionId\n      url\n      replicaCount\n      desiredReplicaCount\n      runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n        totalCount\n      }\n      addresses: ingressFrontends(limit: 100, orderBy: [{createdAt: DESC}]) {\n        items {\n          url\n          state\n          ingressGatewayGroupPurpose\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4165117772f9d67d965eb91d9b2f70e5";

export default node;
