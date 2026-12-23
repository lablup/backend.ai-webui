/**
 * @generated SignedSource<<1a0e0795b15d6a091d0919f4cc9b342e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentLogButton_deployment$data = {
  readonly logReplicas: {
    readonly items: ReadonlyArray<{
      readonly session: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
    }>;
  };
  readonly " $fragmentType": "DeploymentLogButton_deployment";
};
export type DeploymentLogButton_deployment$key = {
  readonly " $data"?: DeploymentLogButton_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentLogButton_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentLogButton_deployment",
  "selections": [
    {
      "alias": "logReplicas",
      "args": [
        {
          "kind": "Literal",
          "name": "filter",
          "value": {
            "state": {
              "equals": "RUNNING"
            }
          }
        },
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
      "concreteType": "ReplicaPage",
      "kind": "LinkedField",
      "name": "replicas",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Replica",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "Session",
              "kind": "LinkedField",
              "name": "session",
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
                  "name": "name",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}},limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "a4b0ff90e9c9011b3af3d73705ef4972";

export default node;
