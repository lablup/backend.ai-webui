/**
 * @generated SignedSource<<4e5266117877255eed38f16d84334000>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type VFolderUsageMode = "DATA" | "GENERAL" | "MODEL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type WebMCPVFolderListToolsFragment$data = ReadonlyArray<{
  readonly cloneable: boolean;
  readonly createdAt: string;
  readonly entityId: string;
  readonly name: string;
  readonly ownerProjectName: string | null | undefined;
  readonly ownerProjectType: ProjectType | null | undefined;
  readonly ownerUserEmail: string | null | undefined;
  readonly quotaScopeId: string;
  readonly storageVolume: {
    readonly name: string;
  } | null | undefined;
  readonly usageMode: VFolderUsageMode;
  readonly vfolderState: VFolderState;
  readonly " $fragmentType": "WebMCPVFolderListToolsFragment";
}>;
export type WebMCPVFolderListToolsFragment$key = ReadonlyArray<{
  readonly " $data"?: WebMCPVFolderListToolsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"WebMCPVFolderListToolsFragment">;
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
  "name": "WebMCPVFolderListToolsFragment",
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
      "alias": "vfolderState",
      "args": null,
      "kind": "ScalarField",
      "name": "state",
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
      "name": "createdAt",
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
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};
})();

(node as any).hash = "eff02a21e922c71c61970cc4f30d80eb";

export default node;
