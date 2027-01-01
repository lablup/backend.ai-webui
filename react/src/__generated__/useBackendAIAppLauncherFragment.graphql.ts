/**
 * @generated SignedSource<<d7f94dbb843d22ab2359a9884240b71c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type useBackendAIAppLauncherFragment$data = {
  readonly entityId: string;
  readonly name: string;
  readonly " $fragmentType": "useBackendAIAppLauncherFragment";
} | null | undefined;
export type useBackendAIAppLauncherFragment$key = {
  readonly " $data"?: useBackendAIAppLauncherFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"useBackendAIAppLauncherFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useBackendAIAppLauncherFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "entityId",
        "storageKey": null
      },
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "b2cc7b60e3b9e405ea210cb9cc4c5797";

export default node;
