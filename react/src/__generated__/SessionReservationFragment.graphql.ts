/**
 * @generated SignedSource<<17007fae612bb9c0ca5c7714385f1a88>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionReservationFragment$data = {
  readonly createdAt: string;
  readonly id: string;
  readonly startedAt: string | null | undefined;
  readonly terminatedAt: string | null | undefined;
  readonly " $fragmentType": "SessionReservationFragment";
};
export type SessionReservationFragment$key = {
  readonly " $data"?: SessionReservationFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionReservationFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionReservationFragment",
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
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "8651134f3e8845da826791660f4874c7";

export default node;
