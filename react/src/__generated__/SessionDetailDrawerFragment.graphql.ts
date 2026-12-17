/**
 * @generated SignedSource<<37aab642ab82421633bf3db736f5d84f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SessionDetailDrawerFragment$data = {
  readonly id: string;
  readonly " $fragmentSpreads": FragmentRefs<"SessionDetailContentFragment">;
  readonly " $fragmentType": "SessionDetailDrawerFragment";
};
export type SessionDetailDrawerFragment$key = {
  readonly " $data"?: SessionDetailDrawerFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionDetailDrawerFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionDetailDrawerFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SessionDetailContentFragment"
    }
  ],
  "type": "Session",
  "abstractKey": null
};

(node as any).hash = "f0de12a97fb34df58c62e01664005ef9";

export default node;
