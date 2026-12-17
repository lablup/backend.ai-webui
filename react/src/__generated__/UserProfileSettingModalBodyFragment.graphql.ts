/**
 * @generated SignedSource<<4d55a6c42ca42397e9546e9f6720e7a0>>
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
  readonly totp: {
    readonly activated: boolean;
  };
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
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "UserTotp",
      "kind": "LinkedField",
      "name": "totp",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "activated",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "User",
  "abstractKey": null
};

(node as any).hash = "5383a100369bb3e11af6f07e7dc6dd9c";

export default node;
