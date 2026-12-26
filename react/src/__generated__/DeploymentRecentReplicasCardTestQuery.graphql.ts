/**
 * @generated SignedSource<<9aa876107fb3c10103c9e842558c3eaa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRecentReplicasCardTestQuery$variables = {
  deploymentId: string;
};
export type DeploymentRecentReplicasCardTestQuery$data = {
  readonly deployment: {
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRecentReplicasCard_deployment">;
  } | null | undefined;
};
export type DeploymentRecentReplicasCardTestQuery = {
  response: DeploymentRecentReplicasCardTestQuery$data;
  variables: DeploymentRecentReplicasCardTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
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
  "equals": "RUNNING"
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v4 = {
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
    "name": "DeploymentRecentReplicasCardTestQuery",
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
            "args": null,
            "kind": "FragmentSpread",
            "name": "DeploymentRecentReplicasCard_deployment"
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
    "name": "DeploymentRecentReplicasCardTestQuery",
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
                  "status": (v2/*: any*/)
                }
              }
            ],
            "concreteType": "ModelReplicaConnection",
            "kind": "LinkedField",
            "name": "replicas",
            "plural": false,
            "selections": [
              (v3/*: any*/)
            ],
            "storageKey": "replicas(filter:{\"healthStatus\":{\"equals\":\"HEALTHY\"},\"status\":{\"equals\":\"RUNNING\"}})"
          },
          {
            "alias": "uncheckedReplicas",
            "args": [
              {
                "kind": "Literal",
                "name": "filter",
                "value": {
                  "healthStatus": {
                    "equals": "NOT_CHECKED"
                  },
                  "status": (v2/*: any*/)
                }
              },
              {
                "kind": "Literal",
                "name": "limit",
                "value": 100
              }
            ],
            "concreteType": "ModelReplicaConnection",
            "kind": "LinkedField",
            "name": "replicas",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelReplicaEdge",
                "kind": "LinkedField",
                "name": "edges",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelReplica",
                    "kind": "LinkedField",
                    "name": "node",
                    "plural": false,
                    "selections": [
                      (v4/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "revisionId",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": "replicas(filter:{\"healthStatus\":{\"equals\":\"NOT_CHECKED\"},\"status\":{\"equals\":\"RUNNING\"}},limit:100)"
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelDefinition",
                "kind": "LinkedField",
                "name": "modelDefinition",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ModelConfig",
                    "kind": "LinkedField",
                    "name": "models",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "concreteType": "ModelServiceConfig",
                        "kind": "LinkedField",
                        "name": "service",
                        "plural": false,
                        "selections": [
                          {
                            "alias": null,
                            "args": null,
                            "concreteType": "ModelHealthCheck",
                            "kind": "LinkedField",
                            "name": "healthCheck",
                            "plural": false,
                            "selections": [
                              {
                                "alias": null,
                                "args": null,
                                "kind": "ScalarField",
                                "name": "enable",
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
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "2a8999e9a9ede19494447c372d7a3fa6",
    "id": null,
    "metadata": {},
    "name": "DeploymentRecentReplicasCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRecentReplicasCardTestQuery(\n  $deploymentId: ID!\n) {\n  deployment(id: $deploymentId) {\n    ...DeploymentRecentReplicasCard_deployment\n    id\n  }\n}\n\nfragment DeploymentRecentReplicasCard_deployment on ModelDeployment {\n  replicaState {\n    desiredReplicaCount\n  }\n  healthyReplicas: replicas(filter: {status: {equals: RUNNING}, healthStatus: {equals: HEALTHY}}) {\n    count\n  }\n  uncheckedReplicas: replicas(filter: {status: {equals: RUNNING}, healthStatus: {equals: NOT_CHECKED}}, limit: 100) {\n    count\n    edges {\n      node {\n        id\n        revisionId\n      }\n    }\n  }\n  currentRevision {\n    id\n    modelDefinition {\n      models {\n        service {\n          healthCheck {\n            enable\n          }\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9500a289a1bfcc14a0a53eed45b40ebf";

export default node;
