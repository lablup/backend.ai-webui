/**
 * @generated SignedSource<<f081688b1113cc3ab6a6732e43c470fe>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type WebMCPDeploymentTools_deployments$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly currentRevision: {
    readonly revisionNumber: number;
  } | null | undefined;
  readonly desiredReplicaCount: number | null | undefined;
  readonly entityId: string;
  readonly name: string;
  readonly openToPublic: boolean;
  readonly replicaCount: number;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly runningReplicas: {
    readonly totalCount: number;
  };
  readonly state: DeploymentState;
  readonly updatedAt: string;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "WebMCPDeploymentTools_deployments";
}>;
export type WebMCPDeploymentTools_deployments$key = ReadonlyArray<{
  readonly " $data"?: WebMCPDeploymentTools_deployments$data;
  readonly " $fragmentSpreads": FragmentRefs<"WebMCPDeploymentTools_deployments">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "WebMCPDeploymentTools_deployments",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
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
      "name": "updatedAt",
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
      "kind": "ScalarField",
      "name": "replicaCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredReplicaCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    },
    {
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
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "revisionNumber",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "f2ace3404bb07f95f43f28087855e2ad";

export default node;
