/**
 * @generated SignedSource<<fb832bc22044f2822841224eaedce15d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIStoragePolicyV2TableFragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly entityId: string;
  readonly id: string;
  readonly maxQuotaScopeSize: number | null | undefined;
  readonly maxVfolderCount: number | null | undefined;
  readonly name: string;
  readonly permissions: ReadonlyArray<StorageVolumePermission>;
  readonly " $fragmentType": "BAIStoragePolicyV2TableFragment";
}>;
export type BAIStoragePolicyV2TableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIStoragePolicyV2TableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIStoragePolicyV2TableFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIStoragePolicyV2TableFragment",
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
      "name": "createdAt",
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

(node as any).hash = "bff49f8e3b86097c85ab218ea50b292e";

export default node;
