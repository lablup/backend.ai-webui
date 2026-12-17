/**
 * @generated SignedSource<<d31ab2963166659e080957931fbacbfc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentSettingModalFragment$data = {
  readonly entityId: string;
  readonly schedulable: boolean;
  readonly " $fragmentType": "AgentSettingModalFragment";
};
export type AgentSettingModalFragment$key = {
  readonly " $data"?: AgentSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentSettingModalFragment",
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
      "name": "schedulable",
      "storageKey": null
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "332f38e9bf0e6f56202cf6065fcb9676";

export default node;
