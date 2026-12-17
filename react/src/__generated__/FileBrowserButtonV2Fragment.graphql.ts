/**
 * @generated SignedSource<<7e5f4b0d9fba29391c37998a81293ccf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type FileBrowserButtonV2Fragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly storageVolumeId: string | null | undefined;
  readonly " $fragmentType": "FileBrowserButtonV2Fragment";
};
export type FileBrowserButtonV2Fragment$key = {
  readonly " $data"?: FileBrowserButtonV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FileBrowserButtonV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "FileBrowserButtonV2Fragment",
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
      "name": "storageVolumeId",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "7323397497352a812526558f37ae3779";

export default node;
