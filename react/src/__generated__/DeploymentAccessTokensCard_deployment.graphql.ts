/**
 * @generated SignedSource<<b836f9bc670ca27f52a59e28b0dc46d8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAccessTokensCard_deployment$data = {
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
      "name": "url",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "6a80170a44bb2cdd792e61634190ba4a";

export default node;
