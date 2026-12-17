/**
 * @generated SignedSource<<48db2c2052149979498c728884130439>>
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
  readonly " $fragmentSpreads": FragmentRefs<"TOTPActivateModalFragment">;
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
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "TOTPActivateModalFragment"
    }
  ],
  "type": "User",
  "abstractKey": null
};

(node as any).hash = "e8780ca045834ab1b8af15363b247e16";

export default node;
