/**
 * @generated SignedSource<<120ef495dbd70877589714fb60c98846>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DefaultForUnspecified = "LIMITED" | "UNLIMITED" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResourcePolicyV2SettingModalFragment$data = {
  readonly allowSudo: boolean | null | undefined;
  readonly containerUidMax: number | null | undefined;
  readonly containerUidMin: number | null | undefined;
  readonly defaultForUnspecified: DefaultForUnspecified;
  readonly entityId: string;
  readonly id: string;
  readonly maxConcurrentLogins: number | null | undefined;
  readonly maxConcurrentSessions: number | null | undefined;
  readonly maxConcurrentSftpSessions: number | null | undefined;
  readonly maxContainersPerSession: number | null | undefined;
  readonly maxCustomizedImageCount: number | null | undefined;
  readonly maxNetworkCount: number | null | undefined;
  readonly maxPendingSessionCount: number | null | undefined;
  readonly maxSessionCountPerModelSession: number | null | undefined;
  readonly maxTier: number | null | undefined;
  readonly name: string;
  readonly totalResourceSlots: ReadonlyArray<{
    readonly quantity: string | null | undefined;
    readonly slotName: string;
  }>;
  readonly " $fragmentType": "ResourcePolicyV2SettingModalFragment";
};
export type ResourcePolicyV2SettingModalFragment$key = {
  readonly " $data"?: ResourcePolicyV2SettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourcePolicyV2SettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourcePolicyV2SettingModalFragment",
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
      "name": "defaultForUnspecified",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceLimit",
      "kind": "LinkedField",
      "name": "totalResourceSlots",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "slotName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "quantity",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentSessions",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentSftpSessions",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxContainersPerSession",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxPendingSessionCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxTier",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowSudo",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "containerUidMin",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "containerUidMax",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxSessionCountPerModelSession",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxCustomizedImageCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxConcurrentLogins",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxNetworkCount",
      "storageKey": null
    }
  ],
  "type": "ResourcePolicy",
  "abstractKey": null
};

(node as any).hash = "00489382c217721d784561f628ecdd7d";

export default node;
