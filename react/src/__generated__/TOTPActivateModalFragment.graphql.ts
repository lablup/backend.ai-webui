/**
 * @generated SignedSource<<ae22ab5d5766c8e1f65554fdc2665ca9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type TOTPActivateModalFragment$data = {
  readonly email: string;
  readonly totp: {
    readonly activated: boolean;
  };
  readonly " $fragmentType": "TOTPActivateModalFragment";
};
export type TOTPActivateModalFragment$key = {
  readonly " $data"?: TOTPActivateModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"TOTPActivateModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "TOTPActivateModalFragment",
  "selections": [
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

(node as any).hash = "5c8587ed75c9c31eba7d6dbcac7289cf";

export default node;
