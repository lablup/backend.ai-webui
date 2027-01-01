/**
 * @generated SignedSource<<677f86fd535391aa93818a3b9596ff4f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ContainerLogModalFragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly clusterHostname: string;
      readonly clusterIdx: number;
      readonly clusterRole: string;
      readonly containerId: string | null | undefined;
      readonly fieldId: string;
    }>;
  };
  readonly name: string;
  readonly state: SessionState;
  readonly terminatedAt: string | null | undefined;
  readonly " $fragmentType": "ContainerLogModalFragment";
};
export type ContainerLogModalFragment$key = {
  readonly " $data"?: ContainerLogModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ContainerLogModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ContainerLogModalFragment",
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
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "terminatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "KernelPage",
      "kind": "LinkedField",
      "name": "kernels",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Kernel",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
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
              "name": "containerId",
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
              "name": "clusterHostname",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "kernels(limit:100)"
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "b482297c14c36771e24f8a018d2e1243";

export default node;
