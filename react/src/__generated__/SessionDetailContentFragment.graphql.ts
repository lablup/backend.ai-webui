/**
 * @generated SignedSource<<a3cb751d0a22505d481418e6efa00ad8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionDetailContentFragment$data = {
  readonly createdAt: string;
  readonly dependencies: ReadonlyArray<{
    readonly entityId: string;
    readonly name: string;
  }>;
  readonly entityId: string;
  readonly id: string;
  readonly idleChecks: {
    readonly items: ReadonlyArray<{
      readonly expireAt: string | null | undefined;
    }>;
  };
  readonly kernels: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"ConnectedKernelListFragment">;
    }>;
  };
  readonly mainKernelGroup: {
    readonly image: {
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
    } | null | undefined;
    readonly imageName: string | null | undefined;
    readonly startupCommand: string | null | undefined;
    readonly vfolderMounts: {
      readonly items: ReadonlyArray<{
        readonly fieldId: string;
        readonly mountDestination: string;
        readonly vfolder: {
          readonly entityId: string;
          readonly name: string;
        } | null | undefined;
      }>;
    };
  } | null | undefined;
  readonly name: string;
  readonly project: {
    readonly domainId: string;
    readonly entityId: string;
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
    readonly name: string;
  } | null | undefined;
  readonly sessionType: SessionType;
  readonly state: SessionState;
  readonly tag: string | null | undefined;
  readonly terminatedAt: string | null | undefined;
  readonly user: {
    readonly email: string;
    readonly entityId: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"BAISessionAgentIdsFragment" | "BAISessionClusterModeFragment" | "BAISessionTypeTokenFragment" | "ContainerLogModalFragment" | "EditableSessionNameFragment" | "SessionActionButtonsFragment" | "SessionIdleChecksNodeFragment" | "SessionReservationFragment" | "SessionStatusBadgeFragment">;
  readonly " $fragmentType": "SessionDetailContentFragment";
} | null | undefined;
export type SessionDetailContentFragment$key = {
  readonly " $data"?: SessionDetailContentFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionDetailContentFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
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
v3 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
],
v4 = [
  (v0/*: any*/),
  (v1/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionDetailContentFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    (v0/*: any*/),
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sessionType",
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
      "name": "tag",
      "storageKey": null
    },
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
        "storageKey": null
      },
      "action": "NONE"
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
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "domainId",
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
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": [
        (v1/*: any*/)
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
          "selections": (v2/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "used",
          "plural": true,
          "selections": (v2/*: any*/),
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "imageName",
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
        },
        {
          "alias": null,
          "args": (v3/*: any*/),
          "concreteType": "KernelGroupVFolderMountPage",
          "kind": "LinkedField",
          "name": "vfolderMounts",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "KernelGroupVFolderMount",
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
                  "name": "mountDestination",
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "VFolder",
                  "kind": "LinkedField",
                  "name": "vfolder",
                  "plural": false,
                  "selections": (v4/*: any*/),
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": "vfolderMounts(limit:100)"
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": (v3/*: any*/),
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
              "args": null,
              "kind": "FragmentSpread",
              "name": "ConnectedKernelListFragment"
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "kernels(limit:100)"
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 20
        }
      ],
      "concreteType": "SessionIdleCheckPage",
      "kind": "LinkedField",
      "name": "idleChecks",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "SessionIdleCheck",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "expireAt",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "idleChecks(limit:20)"
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Session",
      "kind": "LinkedField",
      "name": "dependencies",
      "plural": true,
      "selections": (v4/*: any*/),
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
      "name": "SessionActionButtonsFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAISessionTypeTokenFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "EditableSessionNameFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionReservationFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ContainerLogModalFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionIdleChecksNodeFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "BAISessionAgentIdsFragment"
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

(node as any).hash = "8e840c71b5656fe2460eb8dad8a7b08c";

export default node;
