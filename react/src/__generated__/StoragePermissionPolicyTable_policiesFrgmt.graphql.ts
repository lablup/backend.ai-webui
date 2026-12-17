/**
 * @generated SignedSource<<ec006dd93e693f709172bd5e53fab2f8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type StoragePermissionPolicyTable_policiesFrgmt$data = ReadonlyArray<{
  readonly entityId: string;
  readonly id: string;
  readonly maxQuotaScopeSize: number | null | undefined;
  readonly maxVfolderCount: number | null | undefined;
  readonly name: string;
  readonly permissions: ReadonlyArray<StorageVolumePermission>;
  readonly " $fragmentType": "StoragePermissionPolicyTable_policiesFrgmt";
}>;
export type StoragePermissionPolicyTable_policiesFrgmt$key = ReadonlyArray<{
  readonly " $data"?: StoragePermissionPolicyTable_policiesFrgmt$data;
  readonly " $fragmentSpreads": FragmentRefs<"StoragePermissionPolicyTable_policiesFrgmt">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "StoragePermissionPolicyTable_policiesFrgmt",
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

(node as any).hash = "fdb5f600ac92b56f4f9375a81e47d76f";

export default node;
