/**
 * @generated SignedSource<<bd757c19674760e3e84c6d6459e053b1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AgentResourcesFragment$data = {
  readonly resources: ReadonlyArray<{
    readonly capacity: string;
    readonly reserved: string;
    readonly slotName: string;
    readonly used: string;
  }>;
  readonly " $fragmentType": "AgentResourcesFragment";
};
export type AgentResourcesFragment$key = {
  readonly " $data"?: AgentResourcesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"AgentResourcesFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AgentResourcesFragment",
  "selections": [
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
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "capacity",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "used",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "reserved",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Agent",
  "abstractKey": null
};

(node as any).hash = "b01ad3c9d65f9d642beb1d773735dcf4";

export default node;
