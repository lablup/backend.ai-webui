/**
 * @generated SignedSource<<c0e627d1f48c1f96a12352278e050d09>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentComputePluginsFragment$data = {
  readonly computePlugins: ReadonlyArray<{
    readonly pluginName: string;
    readonly value: string;
  }>;
  readonly resources: ReadonlyArray<{
    readonly slotName: string;
  }>;
  readonly " $fragmentType": "AgentComputePluginsFragment";
};
export type AgentComputePluginsFragment$key = {
  readonly " $data"?: AgentComputePluginsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentComputePluginsFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentComputePluginsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "AgentComputePlugin",
      "kind": "LinkedField",
      "name": "computePlugins",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "pluginName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "value",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "AgentResource",
      "kind": "LinkedField",
      "name": "resources",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "slotName",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "c4658aeec0524912ab90cda0ba875f45";

export default node;
