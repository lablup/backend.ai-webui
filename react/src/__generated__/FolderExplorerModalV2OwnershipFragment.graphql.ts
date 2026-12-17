/**
 * @generated SignedSource<<f1e41de94b3361b9b236a56f54a7498a>>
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

(node as any).hash = "d5c09a8b1da582594e1274e32a77af46";

export default node;
