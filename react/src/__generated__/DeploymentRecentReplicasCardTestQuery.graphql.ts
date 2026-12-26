/**
 * @generated SignedSource<<a3a14a5c14043a8bb99f1bb87b023588>>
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
];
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
            "alias": "availableReplicas",
            "args": [
              {
                "kind": "Literal",
                "name": "filter",
                "value": {
                  "healthStatus": {
                    "in": [
                      "HEALTHY",
                      "NOT_CHECKED"
                    ]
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
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "count",
                "storageKey": null
              }
            ],
            "storageKey": "replicas(filter:{\"healthStatus\":{\"in\":[\"HEALTHY\",\"NOT_CHECKED\"]},\"status\":{\"equals\":\"RUNNING\"}})"
          },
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
    "cacheID": "ad5b1efcc60492b9176510bd5d417f85",
    "id": null,
    "metadata": {},
    "name": "DeploymentRecentReplicasCardTestQuery",
    "operationKind": "query",
    "text": "query DeploymentRecentReplicasCardTestQuery(\n  $deploymentId: ID!\n) {\n  deployment(id: $deploymentId) {\n    ...DeploymentRecentReplicasCard_deployment\n    id\n  }\n}\n\nfragment DeploymentRecentReplicasCard_deployment on ModelDeployment {\n  replicaState {\n    desiredReplicaCount\n  }\n  availableReplicas: replicas(filter: {status: {equals: RUNNING}, healthStatus: {in: [HEALTHY, NOT_CHECKED]}}) {\n    count\n  }\n}\n"
  }
};
})();

(node as any).hash = "9500a289a1bfcc14a0a53eed45b40ebf";

export default node;
