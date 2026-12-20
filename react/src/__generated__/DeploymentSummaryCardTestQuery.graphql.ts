/**
 * @generated SignedSource<<75e2c9f091117da053ed8a004e7d2855>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentSummaryCardTestQuery$variables = {
  deploymentId: string;
  now: string;
};
export type DeploymentSummaryCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentSummaryCard_deployment">;
  } | null | undefined;
};
export type DeploymentSummaryCardTestQuery = {
  response: DeploymentSummaryCardTestQuery$data;
  variables: DeploymentSummaryCardTestQuery$variables;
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
    "name": "now"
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
  "name": "count",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentSummaryCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "args": [
              {
                "kind": "Variable",
                "name": "now",
                "variableName": "now"
              }
            ],
            "kind": "FragmentSpread",
            "name": "DeploymentSummaryCard_deployment"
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
    "name": "DeploymentSummaryCardTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeploymentNetworkAccess",
            "kind": "LinkedField",
            "name": "networkAccess",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "endpointUrl",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "openToPublic",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ReplicaState",
            "kind": "LinkedField",
            "name": "replicaState",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "desiredReplicaCount",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": "healthyReplicas",
            "args": [
              {
                "kind": "Literal",
                "name": "filter",
                "value": {
                  "healthStatus": {
                    "equals": "HEALTHY"
                  },
                  "status": {
                    "equals": "RUNNING"
                  }
                }
              }
            ],
            "concreteType": "ModelReplicaConnection",
            "kind": "LinkedField",
            "name": "replicas",
            "plural": false,
            "selections": [
              (v2/*: any*/)
            ],
            "storageKey": "replicas(filter:{\"healthStatus\":{\"equals\":\"HEALTHY\"},\"status\":{\"equals\":\"RUNNING\"}})"
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelRuntimeConfig",
                "kind": "LinkedField",
                "name": "modelRuntimeConfig",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "RuntimeVariant",
                    "kind": "LinkedField",
                    "name": "runtimeVariant",
                    "plural": false,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "name",
                        "storageKey": null
                      },
                      (v3/*: any*/)
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "deployingRevision",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": "validAccessTokens",
            "args": [
              {
                "fields": [
                  {
                    "fields": [
                      {
                        "kind": "Variable",
                        "name": "after",
                        "variableName": "now"
                      }
                    ],
                    "kind": "ObjectValue",
                    "name": "expiresAt"
                  }
                ],
                "kind": "ObjectValue",
                "name": "filter"
              },
              {
                "kind": "Literal",
                "name": "limit",
                "value": 1
              },
              {
                "kind": "Literal",
                "name": "orderBy",
                "value": [
                  {
                    "direction": "ASC",
                    "field": "EXPIRES_AT"
                  }
                ]
              }
            ],
            "concreteType": "AccessTokenConnection",
            "kind": "LinkedField",
            "name": "accessTokens",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "AccessTokenEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "AccessToken",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v3/*: any*/),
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
              }
            ],
            "storageKey": null
          },
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "4cb64f4490d554fa201ae0bba22c1e48",
    "id": null,
    "metadata": {},
    "name": "DeploymentSummaryCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentSummaryCardTestQuery(\n  $deploymentId: ID!\n  $now: DateTime!\n) {\n  deployment(id: $deploymentId) {\n    ...DeploymentSummaryCard_deployment_IW4K3\n    id\n  }\n}\n\nfragment DeploymentSummaryCard_deployment_IW4K3 on ModelDeployment {\n  networkAccess {\n    endpointUrl\n    openToPublic\n  }\n  replicaState {\n    desiredReplicaCount\n  }\n  healthyReplicas: replicas(filter: {status: {equals: RUNNING}, healthStatus: {equals: HEALTHY}}) {\n    count\n  }\n  currentRevision {\n    id\n    revisionNumber\n    modelRuntimeConfig {\n      runtimeVariant {\n        name\n        id\n      }\n    }\n  }\n  deployingRevision {\n    id\n    revisionNumber\n  }\n  validAccessTokens: accessTokens(filter: {expiresAt: {after: $now}}, orderBy: [{field: EXPIRES_AT, direction: ASC}], limit: 1) {\n    count\n    edges {\n      node {\n        id\n        expiresAt\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "95c7c83108af9103e2db0501ca327b74";

export default node;
