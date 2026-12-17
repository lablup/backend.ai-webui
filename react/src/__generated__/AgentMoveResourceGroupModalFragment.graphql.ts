/**
 * @generated SignedSource<<08432bfd0e2a471057293564d2ef2071>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentMoveResourceGroupModalFragment$data = {
  readonly entityId: string;
  readonly name: string;
  readonly resourceGroupId: string;
  readonly " $fragmentType": "AgentMoveResourceGroupModalFragment";
};
export type AgentMoveResourceGroupModalFragment$key = {
  readonly " $data"?: AgentMoveResourceGroupModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentMoveResourceGroupModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentMoveResourceGroupModalFragment",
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
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceGroupId",
      "storageKey": null
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "2138b20dee08d786dee28f6e3e86a1d1";

export default node;
