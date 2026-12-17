/**
 * @generated SignedSource<<49523d7b98c558675d10bfa423f09638>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentReplicasCard_deployment$data = {
  readonly entityId: string;
  readonly " $fragmentType": "DeploymentReplicasCard_deployment";
};
export type DeploymentReplicasCard_deployment$key = {
  readonly " $data"?: DeploymentReplicasCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentReplicasCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentReplicasCard_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "d08dd0877f4bf78e0f9ee8077e575abe";

export default node;
