/**
 * @generated SignedSource<<8ee2c389258b0f309fd3030b89bc9817>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionHistoryTab_deployment$data = {
  readonly currentRevision: {
    readonly modelDefinition: unknown | null | undefined;
    readonly modelMountConfig: {
      readonly vfolderId: string | null | undefined;
    } | null | undefined;
    readonly runtimeVariantId: string | null | undefined;
  } | null | undefined;
  readonly desiredState: DeploymentDesiredState;
  readonly entityId: string;
  readonly id: string;
  readonly managedBy: DeploymentManager | null | undefined;
  readonly projectId: string;
  readonly state: DeploymentState;
  readonly targetRevision: {
    readonly modelDefinition: unknown | null | undefined;
    readonly modelMountConfig: {
      readonly vfolderId: string | null | undefined;
    } | null | undefined;
    readonly runtimeVariantId: string | null | undefined;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_deployment" | "GeneralDeploymentModal_deployment">;
  readonly " $fragmentType": "DeploymentRevisionHistoryTab_deployment";
};
export type DeploymentRevisionHistoryTab_deployment$key = {
  readonly " $data"?: DeploymentRevisionHistoryTab_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionHistoryTab_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "runtimeVariantId",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "modelDefinition",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "ModelMountConfig",
    "kind": "LinkedField",
    "name": "modelMountConfig",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "vfolderId",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentRevisionHistoryTab_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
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
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "projectId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "managedBy",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "targetRevision",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentAddRevisionModal_deployment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "GeneralDeploymentModal_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "276bbb4ed9b46659bbae2258decacfe1";

export default node;
