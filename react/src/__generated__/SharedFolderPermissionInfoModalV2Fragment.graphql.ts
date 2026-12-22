/**
 * @generated SignedSource<<78421473a289db183017ad57174519a0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SharedFolderPermissionInfoModalV2Fragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly ownerProjectName: string | null | undefined;
  readonly ownerProjectType: ProjectType | null | undefined;
  readonly ownerUserEmail: string | null | undefined;
  readonly quotaScopeId: string;
  readonly " $fragmentSpreads": FragmentRefs<"VFolderPermissionCellV2Fragment">;
  readonly " $fragmentType": "SharedFolderPermissionInfoModalV2Fragment";
};
export type SharedFolderPermissionInfoModalV2Fragment$key = {
  readonly " $data"?: SharedFolderPermissionInfoModalV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SharedFolderPermissionInfoModalV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SharedFolderPermissionInfoModalV2Fragment",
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
      "name": "quotaScopeId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ownerUserEmail",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ownerProjectName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ownerProjectType",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "VFolderPermissionCellV2Fragment"
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "b5d0a745ea33adc3671beef12e6f7290";

export default node;
