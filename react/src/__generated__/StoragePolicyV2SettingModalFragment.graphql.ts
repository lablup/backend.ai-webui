/**
 * @generated SignedSource<<49a39096f5e39f3da61348a2e4d556ba>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type StoragePolicyV2SettingModalFragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly maxQuotaScopeSize: number | null | undefined;
  readonly maxVfolderCount: number | null | undefined;
  readonly name: string;
  readonly permissions: ReadonlyArray<StorageVolumePermission>;
  readonly " $fragmentType": "StoragePolicyV2SettingModalFragment";
};
export type StoragePolicyV2SettingModalFragment$key = {
  readonly " $data"?: StoragePolicyV2SettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"StoragePolicyV2SettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "StoragePolicyV2SettingModalFragment",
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
      "name": "maxVfolderCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "maxQuotaScopeSize",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "permissions",
      "storageKey": null
    }
  ],
  "type": "StoragePolicy",
  "abstractKey": null
};

(node as any).hash = "2da7b0155595d5d0f641df9f348a7c2f";

export default node;
