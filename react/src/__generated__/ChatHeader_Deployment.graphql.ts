/**
 * @generated SignedSource<<cdabee5a19fe46207013352a3bae227b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ChatHeader_Deployment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly " $fragmentType": "ChatHeader_Deployment";
};
export type ChatHeader_Deployment$key = {
  readonly " $data"?: ChatHeader_Deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ChatHeader_Deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ChatHeader_Deployment",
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
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};

(node as any).hash = "398b016029502a40d6b27af932c4678b";

export default node;
