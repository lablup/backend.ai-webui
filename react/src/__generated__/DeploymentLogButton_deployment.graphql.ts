/**
 * @generated SignedSource<<17c91c23e2d2a936071a20c4142574ed>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentLogButton_deployment$data = {
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentLogModal_deployment">;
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
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentLogModal_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "42ba8e79ce8152c693898e1d4be44322";

export default node;
