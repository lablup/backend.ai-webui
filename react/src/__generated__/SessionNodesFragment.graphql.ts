/**
 * @generated SignedSource<<4fb8f7cfdf836c1d6d2dd5cc45d4a041>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionResult = "FAILURE" | "SUCCESS" | "UNDEFINED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionNodesFragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly dependencies: ReadonlyArray<{
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  }>;
  readonly desiredState: SessionDesiredState;
  readonly domain: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly mainKernelGroup: {
    readonly id: string;
    readonly imageName: string | null | undefined;
  } | null | undefined;
  readonly name: string;
  readonly priority: number;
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
  readonly result: SessionResult;
  readonly state: SessionState;
  readonly terminatedAt: string | null | undefined;
  readonly tier: number;
  readonly user: {
    readonly email: string;
    readonly id: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionAgentIdsFragment" | "BAISessionClusterModeFragment" | "BAISessionTypeTokenFragment" | "EditSessionPriorityModalFragment" | "SessionDetailDrawerFragment" | "SessionReservationFragment" | "SessionSlotCellFragment" | "SessionStatusBadgeFragment" | "TerminateSessionModalFragment">;
  readonly " $fragmentType": "SessionNodesFragment";
} | null | undefined>;
export type SessionNodesFragment$key = ReadonlyArray<{
  readonly " $data"?: SessionNodesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionNodesFragment">;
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
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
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
],
v4 = [
  (v0/*: any*/),
  (v2/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "SessionNodesFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": (v0/*: any*/),
      "action": "NONE"
    },
    {
      "kind": "RequiredField",
      "field": (v1/*: any*/),
      "action": "NONE"
    },
    (v2/*: any*/),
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
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "result",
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
          "name": "used",
          "plural": true,
          "selections": (v3/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "requested",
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
      "kind": "ScalarField",
      "name": "tier",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "priority",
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
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionStatusBadgeFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionReservationFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionSlotCellFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionDetailDrawerFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAISessionAgentIdsFragment"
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
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "TerminateSessionModalFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "EditSessionPriorityModalFragment"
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
      "concreteType": "Domain",
      "kind": "LinkedField",
      "name": "domain",
      "plural": false,
      "selections": (v4/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": (v4/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": (v4/*: any*/),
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
      "args": null,
      "concreteType": "Session",
      "kind": "LinkedField",
      "name": "dependencies",
      "plural": true,
      "selections": [
        (v0/*: any*/),
        (v1/*: any*/),
        (v2/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "baefa05dbcce23d813abdfed4f209f30";

export default node;
