/**
 * @generated SignedSource<<1dbaf4647a94ead1f42c0cd89bfb2c12>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentStatus = "ALIVE" | "LOST" | "RESTARTING" | "TERMINATED" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AgentStatusBadgeFragment$data = {
  readonly status: AgentStatus;
  readonly version: string;
  readonly " $fragmentType": "AgentStatusBadgeFragment";
};
export type AgentStatusBadgeFragment$key = {
  readonly " $data"?: AgentStatusBadgeFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentStatusBadgeFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentStatusBadgeFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "status",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "version",
      "storageKey": null
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "0a2e084c8b7d12dcd6ed42bf52aa631c";

export default node;
