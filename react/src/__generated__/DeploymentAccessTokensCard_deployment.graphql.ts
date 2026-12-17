/**
 * @generated SignedSource<<4b7534b1ff6a59c6f473b2acb82bf5cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAccessTokensCard_deployment$data = {
  readonly entityId: string;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "DeploymentAccessTokensCard_deployment";
};
export type DeploymentAccessTokensCard_deployment$key = {
  readonly " $data"?: DeploymentAccessTokensCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentAccessTokensCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentAccessTokensCard_deployment",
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
      "name": "url",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "3e2a0598bd275ac1ea0710e871d057e0";

export default node;
