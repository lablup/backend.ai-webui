/**
 * @generated SignedSource<<b4d2bde190f5f402eca33afc55a55f80>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAISessionTypeTokenFragment$data = {
  readonly sessionType: SessionType;
  readonly " $fragmentType": "BAISessionTypeTokenFragment";
};
export type BAISessionTypeTokenFragment$key = {
  readonly " $data"?: BAISessionTypeTokenFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionTypeTokenFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAISessionTypeTokenFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sessionType",
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "b6a44515b3d95685d979079ed72f0d42";

export default node;
