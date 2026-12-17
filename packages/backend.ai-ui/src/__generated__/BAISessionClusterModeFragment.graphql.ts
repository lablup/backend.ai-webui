/**
 * @generated SignedSource<<f9759f7d4c2ba3951bceb1f42f16abeb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAISessionClusterModeFragment$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly " $fragmentType": "BAISessionClusterModeFragment";
};
export type BAISessionClusterModeFragment$key = {
  readonly " $data"?: BAISessionClusterModeFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionClusterModeFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAISessionClusterModeFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterMode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterSize",
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "77fa8d8308d4eeff4f8eacd176cdfa90";

export default node;
