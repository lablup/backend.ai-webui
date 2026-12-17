/**
 * @generated SignedSource<<83d17554a6eca5fdd477b4c2355406c4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type FairShareWeightSettingModal_UserFragment$data = ReadonlyArray<{
  readonly project: {
    readonly domainId: string;
  } | null | undefined;
  readonly projectId: string;
  readonly user: {
    readonly email: string;
  } | null | undefined;
  readonly userId: string;
  readonly weight: string | null | undefined;
  readonly " $fragmentType": "FairShareWeightSettingModal_UserFragment";
}>;
export type FairShareWeightSettingModal_UserFragment$key = ReadonlyArray<{
  readonly " $data"?: FairShareWeightSettingModal_UserFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FairShareWeightSettingModal_UserFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "FairShareWeightSettingModal_UserFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "userId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "projectId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "weight",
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
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "domainId",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "UserFairShare",
  "abstractKey": null
};

(node as any).hash = "2bd39ed20f45086832778fabb6f8183b";

export default node;
