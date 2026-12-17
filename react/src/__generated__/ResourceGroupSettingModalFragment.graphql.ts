/**
 * @generated SignedSource<<0c54c93b9483d12d81b2bf5545e74e3b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupSettingModalFragment$data = {
  readonly allowedSessionTypes: ReadonlyArray<SessionType>;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly isActive: boolean;
  readonly isPublic: boolean;
  readonly name: string;
  readonly schedulingProfileId: string;
  readonly " $fragmentType": "ResourceGroupSettingModalFragment";
};
export type ResourceGroupSettingModalFragment$key = {
  readonly " $data"?: ResourceGroupSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourceGroupSettingModalFragment",
  "selections": [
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
      "name": "description",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isActive",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isPublic",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowedSessionTypes",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "schedulingProfileId",
      "storageKey": null
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};

(node as any).hash = "aafe330bb86f4c7d3940a08ad260dc71";

export default node;
