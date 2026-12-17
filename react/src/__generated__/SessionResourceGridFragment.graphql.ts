/**
 * @generated SignedSource<<41ec95b576107df7a4bec37bd31244c1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type KernelState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARED" | "PREPARING" | "RUNNING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionResourceGridFragment$data = ReadonlyArray<{
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly createdAt: string;
  readonly entityId: string;
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly clusterHostname: string;
      readonly clusterRole: string;
      readonly fieldId: string;
      readonly resourceAllocations: {
        readonly items: ReadonlyArray<{
          readonly reserved: string;
          readonly slotName: string;
          readonly used: string | null | undefined;
        }>;
      };
      readonly state: KernelState;
    }>;
  };
  readonly mainKernelGroup: {
    readonly imageName: string | null | undefined;
  } | null | undefined;
  readonly name: string;
  readonly resourceAllocation: {
    readonly requested: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly used: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
  };
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly sessionType: SessionType;
  readonly startedAt: string | null | undefined;
  readonly state: SessionState;
  readonly terminatedAt: string | null | undefined;
  readonly " $fragmentType": "SessionResourceGridFragment";
}>;
export type SessionResourceGridFragment$key = ReadonlyArray<{
  readonly " $data"?: SessionResourceGridFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionResourceGridFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "slotName",
  "storageKey": null
},
v3 = [
  (v2/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "quantity",
    "storageKey": null
  }
],
v4 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 64
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "SessionResourceGridFragment",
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
      "name": "sessionType",
      "storageKey": null
    },
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "startedAt",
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
      "args": null,
      "kind": "ScalarField",
      "name": "clusterMode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterSize",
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
      "alias": null,
      "args": null,
      "concreteType": "KernelGroup",
      "kind": "LinkedField",
      "name": "mainKernelGroup",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "imageName",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "SessionResourceAllocation",
      "kind": "LinkedField",
      "name": "resourceAllocation",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "requested",
          "plural": true,
          "selections": (v3/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "used",
          "plural": true,
          "selections": (v3/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": (v4/*: any*/),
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
              "name": "clusterRole",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "clusterHostname",
              "storageKey": null
            },
            (v1/*: any*/),
            {
              "alias": null,
              "args": (v4/*: any*/),
              "concreteType": "ResourceAllocationPage",
              "kind": "LinkedField",
              "name": "resourceAllocations",
              "plural": false,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "ResourceAllocation",
                  "kind": "LinkedField",
                  "name": "items",
                  "plural": true,
                  "selections": [
                    (v2/*: any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "reserved",
                      "storageKey": null
                    },
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "used",
                      "storageKey": null
                    }
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": "resourceAllocations(limit:64)"
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "kernels(limit:64)"
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "979d21327c4f57e1fdabfa5b599041f4";

export default node;
