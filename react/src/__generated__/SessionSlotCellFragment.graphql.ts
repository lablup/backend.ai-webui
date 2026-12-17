/**
 * @generated SignedSource<<0c962a53307d94caaf0b860ec43be488>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionSlotCellFragment$data = {
  readonly entityId: string;
  readonly id: string;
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
  readonly state: SessionState;
  readonly tag: string | null | undefined;
  readonly " $fragmentType": "SessionSlotCellFragment";
};
export type SessionSlotCellFragment$key = {
  readonly " $data"?: SessionSlotCellFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionSlotCellFragment">;
};

const node: ReaderFragment = (function(){
var v0 = [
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
  "metadata": null,
  "name": "SessionSlotCellFragment",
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
          "selections": (v0/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceSlotQuantity",
          "kind": "LinkedField",
          "name": "used",
          "plural": true,
          "selections": (v0/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "ecab60ac3470ed07b038a1bd8a3ead8b";

export default node;
