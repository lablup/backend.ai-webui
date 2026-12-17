/**
 * @generated SignedSource<<67444aebe9c39f58188057a2e4448998>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SFTPServerButtonV2Fragment$data = {
  readonly id: string;
  readonly " $fragmentType": "SFTPServerButtonV2Fragment";
};
export type SFTPServerButtonV2Fragment$key = {
  readonly " $data"?: SFTPServerButtonV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SFTPServerButtonV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SFTPServerButtonV2Fragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "94dfd07cfed09d5ab81d2df5971104a3";

export default node;
