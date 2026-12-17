/**
 * @generated SignedSource<<6ca7ae678dbdc12245a6f4134c7707bd>>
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
  readonly name: string;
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "name",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "cea39cc2b05a273d38c19b16bd697fc9";

export default node;
