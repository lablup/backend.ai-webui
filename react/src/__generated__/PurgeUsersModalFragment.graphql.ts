/**
 * @generated SignedSource<<be4fd02864f93890a601529b3c7518da>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type PurgeUsersModalFragment$data = ReadonlyArray<{
  readonly email: string;
  readonly entityId: string;
  readonly id: string;
  readonly " $fragmentType": "PurgeUsersModalFragment";
}>;
export type PurgeUsersModalFragment$key = ReadonlyArray<{
  readonly " $data"?: PurgeUsersModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"PurgeUsersModalFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "PurgeUsersModalFragment",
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
      "name": "email",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

(node as any).hash = "6ac4e8e7e5010c7288bba0ea4409c15e";

export default node;
