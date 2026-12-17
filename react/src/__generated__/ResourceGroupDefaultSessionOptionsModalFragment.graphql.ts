/**
 * @generated SignedSource<<4188925b00fa9aff4b6cda5570f583c8>>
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
export type ResourceGroupDefaultSessionOptionsModalFragment$data = {
  readonly name: string;
  readonly schedulingProfile: {
    readonly defaultAgentSelectionPolicy: AgentSelectionPolicy;
    readonly defaultIsPreemptible: boolean;
    readonly defaultPriority: number;
    readonly entityId: string;
    readonly handlerOptions: unknown;
    readonly resourceGroups: {
      readonly totalCount: number;
    };
  } | null | undefined;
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

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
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
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
      "selections": [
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
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceGroupPage",
          "kind": "LinkedField",
          "name": "resourceGroups",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "totalCount",
              "storageKey": null
            }
          ],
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
})();

(node as any).hash = "d628d2ac99596292732e68b81490e2b0";

export default node;
