/**
 * @generated SignedSource<<6652cabcc23e81e0c9ad7d1a10432ee8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type KernelState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARED" | "PREPARING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ConnectedKernelListFragment$data = ReadonlyArray<{
  readonly agent: {
    readonly entityId: string;
    readonly name: string;
  } | null | undefined;
  readonly clusterHostname: string;
  readonly clusterIdx: number;
  readonly clusterRole: string;
  readonly containerId: string | null | undefined;
  readonly fieldId: string;
  readonly id: string;
  readonly state: KernelState;
  readonly " $fragmentType": "ConnectedKernelListFragment";
}>;
export type ConnectedKernelListFragment$key = ReadonlyArray<{
  readonly " $data"?: ConnectedKernelListFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ConnectedKernelListFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ConnectedKernelListFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fieldId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterHostname",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterIdx",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterRole",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "containerId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Agent",
      "kind": "LinkedField",
      "name": "agent",
      "plural": false,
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
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Kernel",
  "abstractKey": null
};

(node as any).hash = "5cc2ef47bf6fa422a31513667f7b8e20";

export default node;
