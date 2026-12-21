/**
 * @generated SignedSource<<8625f099a63383cc0438f5d0368a3e5e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRecentReplicasCard_deployment$data = {
  readonly availableReplicas: {
    readonly count: number;
  } | null | undefined;
  readonly replicaState: {
    readonly desiredReplicaCount: number;
  };
  readonly " $fragmentType": "DeploymentRecentReplicasCard_deployment";
};
export type DeploymentRecentReplicasCard_deployment$key = {
  readonly " $data"?: DeploymentRecentReplicasCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRecentReplicasCard_deployment">;
};

const node: ReaderFragment = {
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
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};

(node as any).hash = "89cead73952c49d5742b43641a839105";

export default node;
