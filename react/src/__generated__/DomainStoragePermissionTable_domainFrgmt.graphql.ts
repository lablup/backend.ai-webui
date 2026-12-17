/**
 * @generated SignedSource<<53349979a595c46d120d265c60bf7676>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type StorageVolumePermission = "CREATE" | "DELETE" | "DOWNLOAD_FILE" | "INVITE_OTHERS" | "MODIFY" | "MOUNT_IN_SESSION" | "SET_USER_PERM" | "UPLOAD_FILE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DomainStoragePermissionTable_domainFrgmt$data = {
  readonly entityId: string;
  readonly name: string;
  readonly storageGroupAssignments: ReadonlyArray<{
    readonly storageGroupId: string;
    readonly storagePolicy: {
      readonly name: string;
      readonly permissions: ReadonlyArray<StorageVolumePermission>;
    } | null | undefined;
    readonly storagePolicyId: string | null | undefined;
    readonly storageProfile: {
      readonly name: string;
    } | null | undefined;
    readonly storageProfileId: string | null | undefined;
  }>;
  readonly " $fragmentType": "DomainStoragePermissionTable_domainFrgmt";
};
export type DomainStoragePermissionTable_domainFrgmt$key = {
  readonly " $data"?: DomainStoragePermissionTable_domainFrgmt$data;
  readonly " $fragmentSpreads": FragmentRefs<"DomainStoragePermissionTable_domainFrgmt">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DomainStoragePermissionTable_domainFrgmt",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "DomainStorageGroupAssignment",
      "kind": "LinkedField",
      "name": "storageGroupAssignments",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "storageGroupId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "storagePolicyId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "storageProfileId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "StoragePolicy",
          "kind": "LinkedField",
          "name": "storagePolicy",
          "plural": false,
          "selections": [
            (v0/*: any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "permissions",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "StorageProfile",
          "kind": "LinkedField",
          "name": "storageProfile",
          "plural": false,
          "selections": [
            (v0/*: any*/)
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Domain",
  "abstractKey": null
};
})();

(node as any).hash = "e5db241bf86e8a2a086632b5371f3af7";

export default node;
