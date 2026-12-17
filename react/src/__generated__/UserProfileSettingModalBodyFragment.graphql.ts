/**
 * @generated SignedSource<<3e72afa432d09860d06cf55ebc2d42bb>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type UserProfileSettingModalBodyFragment$data = {
  readonly allowedClientIps: ReadonlyArray<string> | null | undefined;
  readonly email: string;
  readonly fullName: string | null | undefined;
  readonly id: string;
  readonly " $fragmentType": "UserProfileSettingModalBodyFragment";
};
export type UserProfileSettingModalBodyFragment$key = {
  readonly " $data"?: UserProfileSettingModalBodyFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"UserProfileSettingModalBodyFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "UserProfileSettingModalBodyFragment",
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
      "name": "email",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fullName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowedClientIps",
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

(node as any).hash = "37e0ff7bb5379b73113c9fb89620f340";

export default node;
