/**
 * @generated SignedSource<<3d99113f03dd3d33dee1dd31921382fa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIVirtualFolderNodeNotificationItemV2Fragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly " $fragmentType": "BAIVirtualFolderNodeNotificationItemV2Fragment";
};
export type BAIVirtualFolderNodeNotificationItemV2Fragment$key = {
  readonly " $data"?: BAIVirtualFolderNodeNotificationItemV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIVirtualFolderNodeNotificationItemV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIVirtualFolderNodeNotificationItemV2Fragment",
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
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "95ac96181bcf131045151994c067c2d3";

export default node;
