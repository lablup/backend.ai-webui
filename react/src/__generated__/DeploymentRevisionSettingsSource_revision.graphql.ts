/**
 * @generated SignedSource<<8a4e9b9bae3cfb04c2ef0e46195ce5a1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionSettingsSource_revision$data = {
  readonly revisionPreset: {
    readonly name: string;
  } | null | undefined;
  readonly revisionPresetId: string | null | undefined;
  readonly " $fragmentType": "DeploymentRevisionSettingsSource_revision";
};
export type DeploymentRevisionSettingsSource_revision$key = {
  readonly " $data"?: DeploymentRevisionSettingsSource_revision$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionSettingsSource_revision">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentRevisionSettingsSource_revision",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "revisionPresetId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevisionPreset",
      "kind": "LinkedField",
      "name": "revisionPreset",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ModelRevision",
  "abstractKey": null
};

(node as any).hash = "a3c6214c5a7a2f15027cf4079ba61462";

export default node;
