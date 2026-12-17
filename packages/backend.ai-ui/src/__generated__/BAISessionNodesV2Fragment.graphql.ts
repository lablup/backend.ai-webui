/**
 * @generated SignedSource<<2a2f4ff078f26c968a03129a56b0ed98>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAISessionNodesV2Fragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly entityId: string;
  readonly entityLabels: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
  };
  readonly id: string;
  readonly mainKernelGroup: {
    readonly id: string;
    readonly imageName: string | null | undefined;
  } | null | undefined;
  readonly name: string;
  readonly project: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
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
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly state: SessionState;
  readonly terminatedAt: string | null | undefined;
  readonly user: {
    readonly email: string;
    readonly id: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionClusterModeFragment" | "BAISessionTypeTokenFragment">;
  readonly " $fragmentType": "BAISessionNodesV2Fragment";
} | null | undefined>;
export type BAISessionNodesV2Fragment$key = ReadonlyArray<{
  readonly " $data"?: BAISessionNodesV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionNodesV2Fragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v2 = [
  (v0/*: any*/),
  (v1/*: any*/)
],
v3 = [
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
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAISessionNodesV2Fragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": (v0/*: any*/),
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v1/*: any*/),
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
      "name": "createdAt",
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
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": (v2/*: any*/),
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
      "args": null,
      "concreteType": "KernelGroup",
      "kind": "LinkedField",
      "name": "mainKernelGroup",
      "plural": false,
      "selections": [
        (v0/*: any*/),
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
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "user",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "key": "ASC"
            }
          ]
        }
      ],
      "concreteType": "EntityLabelPage",
      "kind": "LinkedField",
      "name": "entityLabels",
      "plural": false,
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelTokensFragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelSettingModalFragment"
        }
      ],
      "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAISessionTypeTokenFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAISessionClusterModeFragment"
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "e87e4d91ef9093289e3c2f493e4f0853";

export default node;
