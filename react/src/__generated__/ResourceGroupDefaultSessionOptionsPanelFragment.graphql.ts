/**
 * @generated SignedSource<<a1285a17b1c6c0c47e86a077bf9b4c4e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type AgentSelectionPolicy = "PREFERRED" | "STRICT" | "%future added value";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupDefaultSessionOptionsPanelFragment$data = {
  readonly schedulingProfile: {
    readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
    readonly defaultIsPreemptible: boolean;
    readonly defaultPriority: number;
    readonly entityId: string;
    readonly handlerOptions: unknown;
    readonly name: string;
  } | null | undefined;
  readonly sessionProfile: {
    readonly clusterMode: ClusterMode | null | undefined;
    readonly kernel: {
      readonly batchTimeoutSeconds: number | null | undefined;
      readonly bootstrapScript: string | null | undefined;
      readonly image: {
        readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
      } | null | undefined;
      readonly resources: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly sharedMemory: number | null | undefined;
      readonly startupCommand: string | null | undefined;
    };
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDefaultSessionOptionsModalFragment">;
  readonly " $fragmentType": "ResourceGroupDefaultSessionOptionsPanelFragment";
};
export type ResourceGroupDefaultSessionOptionsPanelFragment$key = {
  readonly " $data"?: ResourceGroupDefaultSessionOptionsPanelFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDefaultSessionOptionsPanelFragment">;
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
  "name": "ResourceGroupDefaultSessionOptionsPanelFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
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
          "name": "defaultPriority",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "defaultIsPreemptible",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "defaultAgentSelectionPolicy",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "handlerOptions",
          "storageKey": null
        }
      ],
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
        (v0/*: any*/),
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
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Image",
              "kind": "LinkedField",
              "name": "image",
              "plural": false,
              "selections": [
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "BAIImageNodeSimpleTagV2Fragment"
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ResourceGroupDefaultSessionOptionsModalFragment"
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};
})();

(node as any).hash = "5b009d8065c9fc5b852b5dea0def7480";

export default node;
