/**
 * @generated SignedSource<<7c58b856764ba0ebd014de869963dc2c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelDeploymentSummaryTestQuery$variables = Record<PropertyKey, never>;
export type ModelDeploymentSummaryTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"ModelDeploymentSummary_deployment">;
  } | null | undefined;
};
export type ModelDeploymentSummaryTestQuery = {
  response: ModelDeploymentSummaryTestQuery$data;
  variables: ModelDeploymentSummaryTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "id",
    "value": "deployment"
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "ModelDeploymentSummaryTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ModelDeploymentSummary_deployment"
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "ModelDeploymentSummaryTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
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
            "name": "targetRevisionId",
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
            "name": "openToPublic",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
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
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": "deployment(id:\"deployment\")"
      }
    ]
  },
  "params": {
    "cacheID": "a1a7b14313e063d15a0341c90b28f46d",
    "id": null,
    "metadata": {
      "relayTestingSelectionTypeInfo": {
        "deployment": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "Deployment"
        },
        "deployment.accessTokens": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "DeploymentAccessTokenPage"
        },
        "deployment.accessTokens.totalCount": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Int"
        },
        "deployment.entityId": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "UUID"
        },
        "deployment.id": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "ID"
        },
        "deployment.openToPublic": {
          "enumValues": null,
          "nullable": false,
          "plural": false,
          "type": "Boolean"
        },
        "deployment.targetRevisionId": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "UUID"
        },
        "deployment.url": {
          "enumValues": null,
          "nullable": true,
          "plural": false,
          "type": "String"
        }
      }
    },
    "name": "ModelDeploymentSummaryTestQuery",
    "operationKind": "query",
    "text": "query ModelDeploymentSummaryTestQuery {\n  deployment(id: \"deployment\") {\n    ...ModelDeploymentSummary_deployment\n    id\n  }\n}\n\nfragment DeploymentEndpointCard_deployment on Deployment {\n  url\n  openToPublic\n  accessTokens {\n    totalCount\n  }\n}\n\nfragment ModelDeploymentSummary_deployment on Deployment {\n  entityId\n  targetRevisionId\n  ...DeploymentEndpointCard_deployment\n}\n"
  }
};
})();

(node as any).hash = "436026d9909fa1347f55e3fd6fcc1183";

export default node;
