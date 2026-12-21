/**
 * @generated SignedSource<<1a33e6547cf7905603edf218522044cb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ReplicaHealthStatus = "DEGRADED" | "HEALTHY" | "NOT_CHECKED" | "UNHEALTHY" | "%future added value";
export type ReplicaStatus = "FAILED_TO_START" | "PROVISIONING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type DeploymentRecentReplicaListQuery$variables = {
  deploymentId: string;
  limit: number;
};
export type DeploymentRecentReplicaListQuery$data = {
  readonly deployment: {
    readonly replicas: {
      readonly edges: ReadonlyArray<{
        readonly node: {
          readonly createdAt: string;
          readonly fieldId: string;
          readonly healthStatus: ReplicaHealthStatus;
          readonly id: string;
          readonly revision: {
            readonly id: string;
            readonly revisionNumber: number;
          } | null | undefined;
          readonly sessionV2: {
            readonly entityId: string;
            readonly id: string;
          } | null | undefined;
          readonly status: ReplicaStatus;
        };
      }>;
    } | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRecentReplicasCard_deployment">;
  } | null | undefined;
};
export type DeploymentRecentReplicaListQuery = {
  response: DeploymentRecentReplicaListQuery$data;
  variables: DeploymentRecentReplicaListQuery$variables;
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
      "kind": "Literal",
      "name": "filter",
      "value": {
        "status": {
          "notIn": [
            "TERMINATED",
            "FAILED_TO_START"
          ]
        }
      }
    },
    {
      "kind": "Variable",
      "name": "limit",
      "variableName": "limit"
    },
    {
      "kind": "Literal",
      "name": "offset",
      "value": 0
    },
    {
      "kind": "Literal",
      "name": "orderBy",
      "value": [
        {
          "direction": "DESC",
          "field": "CREATED_AT"
        }
      ]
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
              "name": "status",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "healthStatus",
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
              "concreteType": "ModelRevision",
              "kind": "LinkedField",
              "name": "revision",
              "plural": false,
              "selections": [
                (v2/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "revisionNumber",
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "SessionV2",
              "kind": "LinkedField",
              "name": "sessionV2",
              "plural": false,
              "selections": [
                (v2/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "entityId",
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
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentRecentReplicaListQuery",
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
          },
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
    "name": "DeploymentRecentReplicaListQuery",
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
          (v3/*: any*/),
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "debfde4951e33438866150f2cda9f4d1",
    "id": null,
    "metadata": {},
    "name": "DeploymentRecentReplicaListQuery",
    "operationKind": "query",
    "text": "query DeploymentRecentReplicaListQuery(\n  $deploymentId: ID!\n  $limit: Int!\n) {\n  deployment(id: $deploymentId) {\n    ...DeploymentRecentReplicasCard_deployment\n    replicas(filter: {status: {notIn: [TERMINATED, FAILED_TO_START]}}, orderBy: [{field: CREATED_AT, direction: DESC}], limit: $limit, offset: 0) {\n      edges {\n        node {\n          id\n          fieldId\n          status\n          healthStatus\n          createdAt\n          revision {\n            id\n            revisionNumber\n          }\n          sessionV2 {\n            id\n            entityId\n          }\n        }\n      }\n    }\n    id\n  }\n}\n\nfragment DeploymentRecentReplicasCard_deployment on ModelDeployment {\n  replicaState {\n    desiredReplicaCount\n  }\n  availableReplicas: replicas(filter: {status: {equals: RUNNING}, healthStatus: {in: [HEALTHY, NOT_CHECKED]}}) {\n    count\n  }\n}\n"
  }
};
})();

(node as any).hash = "4c2983b7a6fd1876112d11945bb26804";

export default node;
