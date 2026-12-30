/**
 * @generated SignedSource<<cf2c7714e86a9a5d18ec241d1e2fe147>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentEndpointCard_deployment$data = {
  readonly openToPublic: boolean;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "DeploymentEndpointCard_deployment";
};
export type DeploymentEndpointCard_deployment$key = {
  readonly " $data"?: DeploymentEndpointCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentEndpointCard_deployment",
  "selections": [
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
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "44be7d45be29a2f6297c02eeb359a89f";

export default node;
