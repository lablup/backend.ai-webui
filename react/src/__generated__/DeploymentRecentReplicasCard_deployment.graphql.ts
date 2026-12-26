/**
 * @generated SignedSource<<0fed07971c0f5f9cb7900f101c11e8d8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRecentReplicasCard_deployment$data = {
  readonly currentRevision: {
    readonly id: string;
    readonly modelDefinition: {
      readonly models: ReadonlyArray<{
        readonly service: {
          readonly healthCheck: {
            readonly enable: boolean;
          } | null | undefined;
        } | null | undefined;
      }>;
    } | null | undefined;
  } | null | undefined;
  readonly healthyReplicas: {
    readonly count: number;
  } | null | undefined;
  readonly replicaState: {
    readonly desiredReplicaCount: number;
  };
  readonly uncheckedReplicas: {
    readonly count: number;
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly id: string;
        readonly revisionId: string;
      };
    }>;
  } | null | undefined;
  readonly " $fragmentType": "DeploymentRecentReplicasCard_deployment";
};
export type DeploymentRecentReplicasCard_deployment$key = {
  readonly " $data"?: DeploymentRecentReplicasCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRecentReplicasCard_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "equals": "RUNNING"
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "count",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentRecentReplicasCard_deployment",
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
            "status": (v0/*: any*/)
          }
        }
      ],
      "concreteType": "ModelReplicaConnection",
      "kind": "LinkedField",
      "name": "replicas",
      "plural": false,
      "selections": [
        (v1/*: any*/)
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
            "status": (v0/*: any*/)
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
        (v1/*: any*/),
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
        (v2/*: any*/),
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
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};
})();

(node as any).hash = "83856d55cc979b0aff344bbc9db7551f";

export default node;
