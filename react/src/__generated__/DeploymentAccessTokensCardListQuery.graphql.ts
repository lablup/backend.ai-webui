/**
 * @generated SignedSource<<7f6bc8ba7477875a6ec409ccb65bcbdd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAccessTokensCardListQuery$variables = {
  deploymentId: string;
  limit: number;
  offset: number;
};
export type DeploymentAccessTokensCardListQuery$data = {
  readonly deployment: {
    readonly accessTokens: {
      readonly items: ReadonlyArray<{
        readonly createdAt: string;
        readonly expiresAt: string | null | undefined;
        readonly fieldId: string;
        readonly id: string;
      }>;
      readonly totalCount: number;
    };
  } | null | undefined;
};
export type DeploymentAccessTokensCardListQuery = {
  response: DeploymentAccessTokensCardListQuery$data;
  variables: DeploymentAccessTokensCardListQuery$variables;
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
  "name": "id",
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
    }
  ],
  "concreteType": "DeploymentAccessTokenPage",
  "kind": "LinkedField",
  "name": "accessTokens",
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
      "concreteType": "DeploymentAccessToken",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        (v2/*: any*/),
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
          "name": "createdAt",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "expiresAt",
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
    "name": "DeploymentAccessTokensCardListQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v3/*: any*/)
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
    "name": "DeploymentAccessTokensCardListQuery",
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
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "f6d992ca240e42a455dc2b62b5f1eef9",
    "id": null,
    "metadata": {},
    "name": "DeploymentAccessTokensCardListQuery",
    "operationKind": "query",
    "text": "query DeploymentAccessTokensCardListQuery(\n  $deploymentId: UUID!\n  $limit: Int!\n  $offset: Int!\n) {\n  deployment(id: $deploymentId) {\n    accessTokens(limit: $limit, offset: $offset) {\n      totalCount\n      items {\n        id\n        fieldId\n        createdAt\n        expiresAt\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "548d93b3f538acc9da0997c2d2f310e3";

export default node;
