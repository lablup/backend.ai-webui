/**
 * @generated SignedSource<<a62d033c4fee107e73e0bc79482b1aa1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupDefaultSessionOptionsModalFragment$data = {
  readonly name: string;
  readonly sessionProfile: {
    readonly clusterMode: ClusterMode | null | undefined;
    readonly entityId: string;
    readonly kernel: {
      readonly batchTimeoutSeconds: number | null | undefined;
      readonly bootstrapScript: string | null | undefined;
      readonly imageId: string | null | undefined;
      readonly resources: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly sharedMemory: number | null | undefined;
      readonly startupCommand: string | null | undefined;
    };
  } | null | undefined;
  readonly " $fragmentType": "ResourceGroupDefaultSessionOptionsModalFragment";
};
export type ResourceGroupDefaultSessionOptionsModalFragment$key = {
  readonly " $data"?: ResourceGroupDefaultSessionOptionsModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDefaultSessionOptionsModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourceGroupDefaultSessionOptionsModalFragment",
  "selections": [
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
      "concreteType": "SessionProfile",
      "kind": "LinkedField",
      "name": "sessionProfile",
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
          "name": "clusterMode",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionProfileKernel",
          "kind": "LinkedField",
          "name": "kernel",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "imageId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "sharedMemory",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "ResourceSlotQuantity",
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
                  "name": "quantity",
                  "storageKey": null
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "startupCommand",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "bootstrapScript",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "batchTimeoutSeconds",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};

(node as any).hash = "f69be73f0e4796ab26f250ebb5e6f162";

export default node;
