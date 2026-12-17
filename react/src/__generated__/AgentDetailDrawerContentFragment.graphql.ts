/**
 * @generated SignedSource<<45c5d37ba199e33da16a7c136bf22c9c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentStatus = "ALIVE" | "LOST" | "RESTARTING" | "TERMINATED" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AgentDetailDrawerContentFragment$data = {
  readonly addr: string | null | undefined;
  readonly entityId: string;
  readonly firstContactAt: string | null | undefined;
  readonly name: string;
  readonly region: string | null | undefined;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly resourceGroupId: string;
  readonly schedulable: boolean;
  readonly status: AgentStatus;
  readonly " $fragmentSpreads": FragmentRefs<"AgentActionButtonsFragment" | "AgentComputePluginsFragment" | "AgentResourcesFragment" | "AgentStatusBadgeFragment">;
  readonly " $fragmentType": "AgentDetailDrawerContentFragment";
};
export type AgentDetailDrawerContentFragment$key = {
  readonly " $data"?: AgentDetailDrawerContentFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentDetailDrawerContentFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentDetailDrawerContentFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "addr",
      "storageKey": null
    },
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
      "name": "schedulable",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "firstContactAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "region",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceGroupId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentStatusBadgeFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentComputePluginsFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentResourcesFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AgentActionButtonsFragment"
    }
  ],
  "type": "Agent",
  "abstractKey": null
};
})();

(node as any).hash = "d60ad1239e8a0f4b2fa9ea5992aab135";

export default node;
