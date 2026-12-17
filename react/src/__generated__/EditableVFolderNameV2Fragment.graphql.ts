/**
 * @generated SignedSource<<a2ecfc7aa2fc6e5f52cd31209c8fae45>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type EditableVFolderNameV2Fragment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly project: {
    readonly creatorId: string | null | undefined;
    readonly type: ProjectType;
  } | null | undefined;
  readonly projectId: string;
  readonly state: VFolderState;
  readonly " $fragmentType": "EditableVFolderNameV2Fragment";
};
export type EditableVFolderNameV2Fragment$key = {
  readonly " $data"?: EditableVFolderNameV2Fragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"EditableVFolderNameV2Fragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "EditableVFolderNameV2Fragment",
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
      "name": "state",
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
      "name": "projectId",
      "storageKey": null
    },
    {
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
          "name": "type",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "creatorId",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "VFolder",
  "abstractKey": null
};

(node as any).hash = "646927a5116564dac8606a33644a94d8";

export default node;
