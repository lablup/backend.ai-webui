/**
 * @generated SignedSource<<a0d58053b9110e4ba31e5fa3ade49db8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type FolderExplorerModalV2OwnershipFragment$data = {
  readonly project: {
    readonly name: string;
    readonly type: ProjectType;
  } | null | undefined;
  readonly quotaScopeId: string;
  readonly " $fragmentType": "FolderExplorerModalV2OwnershipFragment";
};
export type FolderExplorerModalV2OwnershipFragment$key = {
  readonly " $data"?: FolderExplorerModalV2OwnershipFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"FolderExplorerModalV2OwnershipFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "FolderExplorerModalV2OwnershipFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "quotaScopeId",
      "storageKey": null
    },
    {
      "kind": "CatchField",
      "field": {
        "alias": null,
        "args": null,
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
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
            "name": "type",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      "to": "NULL"
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "fa5c8b5938bd0b738124805647defc52";

export default node;
