/**
 * @generated SignedSource<<c3132e51a04fab124cb1b74fadcda69d>>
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
export type BAIComputeSessionNodeNotificationItemFragment$data = {
  readonly desiredState: SessionDesiredState;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly result: SessionResult;
  readonly state: SessionState;
  readonly " $fragmentSpreads": FragmentRefs<"SessionActionButtonsFragment" | "SessionStatusBadgeFragment">;
  readonly " $fragmentType": "BAIComputeSessionNodeNotificationItemFragment";
};
export type BAIComputeSessionNodeNotificationItemFragment$key = {
  readonly " $data"?: BAIComputeSessionNodeNotificationItemFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIComputeSessionNodeNotificationItemFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIComputeSessionNodeNotificationItemFragment",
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
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionActionButtonsFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionStatusBadgeFragment"
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "75633ee762125b446069282663430a04";

export default node;
