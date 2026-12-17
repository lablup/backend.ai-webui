/**
 * @generated SignedSource<<b61f167edbb476dfd4e5446ff4b84338>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentActionButtonsFragment$data = {
  readonly " $fragmentSpreads": FragmentRefs<"AgentMoveResourceGroupModalFragment" | "AgentSettingModalFragment">;
  readonly " $fragmentType": "AgentActionButtonsFragment";
};
export type AgentActionButtonsFragment$key = {
  readonly " $data"?: AgentActionButtonsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentActionButtonsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentActionButtonsFragment",
  "selections": [
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentSettingModalFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentMoveResourceGroupModalFragment"
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "4f74db95ddcdfbca1bfdf011534e4a12";

export default node;
