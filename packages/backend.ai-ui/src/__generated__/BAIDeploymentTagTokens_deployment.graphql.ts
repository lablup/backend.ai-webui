/**
 * @generated SignedSource<<95bb8ee494b14fe968297054676bf934>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIDeploymentTagTokens_deployment$data = {
  readonly tags: ReadonlyArray<string>;
  readonly " $fragmentType": "BAIDeploymentTagTokens_deployment";
};
export type BAIDeploymentTagTokens_deployment$key = {
  readonly " $data"?: BAIDeploymentTagTokens_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIDeploymentTagTokens_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIDeploymentTagTokens_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tags",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "0ff91649f7b767847bc3afd90b562d2b";

export default node;
