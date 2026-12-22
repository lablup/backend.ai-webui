/**
 * @generated SignedSource<<467cd9af4f620e589cce1fbb04bfe270>>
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
  readonly ownerProjectType: ProjectType | null | undefined;
  readonly project: {
    readonly domainId: string;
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
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ownerProjectType",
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
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "domainId",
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

(node as any).hash = "880e1a59d9ca400a206236f1d1b4007d";

export default node;
