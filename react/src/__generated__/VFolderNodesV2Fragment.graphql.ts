/**
 * @generated SignedSource<<2d807594f26abe3aa9466e4c72029a33>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderUsageMode = "DATA" | "GENERAL" | "MODEL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type VFolderNodesV2Fragment$data = ReadonlyArray<{
  readonly cloneable: boolean;
  readonly createdAt: string;
  readonly desiredState: VFolderDesiredState | null | undefined;
  readonly entityId: string;
  readonly entityLabels: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
  };
  readonly id: string;
  readonly name: string;
  readonly permissions: ReadonlyArray<PermissionBit>;
  readonly project: {
    readonly creator: {
      readonly email: string;
    } | null | undefined;
    readonly creatorId: string | null | undefined;
    readonly name: string;
    readonly type: ProjectType;
  } | null | undefined;
  readonly projectId: string;
  readonly quotaScopeId: string;
  readonly state: VFolderState;
  readonly storageVolume: {
    readonly name: string;
  } | null | undefined;
  readonly updatedAt: string;
  readonly usageMode: VFolderUsageMode;
  readonly " $fragmentSpreads": FragmentRefs<"DeleteForeverVFolderModalV2Fragment" | "InviteFolderSettingModalFragment" | "SharedFolderPermissionInfoModalV2Fragment" | "VFolderNodeIdenticonV2Fragment" | "VFolderNodesV2AutoMountCellFragment">;
  readonly " $fragmentType": "VFolderNodesV2Fragment";
} | null | undefined>;
export type VFolderNodesV2Fragment$key = ReadonlyArray<{
  readonly " $data"?: VFolderNodesV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderNodesV2Fragment">;
}>;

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
  "metadata": {
    "plural": true
  },
  "name": "VFolderNodesV2Fragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "NONE"
    },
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
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "usageMode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "cloneable",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "quotaScopeId",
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
      "name": "permissions",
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
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "StorageVolume",
      "kind": "LinkedField",
      "name": "storageVolume",
      "plural": false,
      "selections": [
        (v0/*: any*/)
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
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "type",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "creatorId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "User",
          "kind": "LinkedField",
          "name": "creator",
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
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "EntityLabelPage",
      "kind": "LinkedField",
      "name": "entityLabels",
      "plural": false,
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelTokensFragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelSettingModalFragment"
        }
      ],
      "storageKey": "entityLabels(limit:100)"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "VFolderNodesV2AutoMountCellFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "VFolderNodeIdenticonV2Fragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "SharedFolderPermissionInfoModalV2Fragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "InviteFolderSettingModalFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeleteForeverVFolderModalV2Fragment"
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};
})();

(node as any).hash = "544247042529e1f8a11f90f068311a39";

export default node;
