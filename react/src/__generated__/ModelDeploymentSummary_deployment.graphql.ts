/**
 * @generated SignedSource<<d5173732fa92c29a0de06d71b9a7616b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelDeploymentSummary_deployment$data = {
  readonly entityId: string;
  readonly targetRevisionId: string | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
  readonly " $fragmentType": "ModelDeploymentSummary_deployment";
};
export type ModelDeploymentSummary_deployment$key = {
  readonly " $data"?: ModelDeploymentSummary_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelDeploymentSummary_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ModelDeploymentSummary_deployment",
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
      "name": "targetRevisionId",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentEndpointCard_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "c1d2ffe3c86e7bd423e3516b0d149109";

export default node;
