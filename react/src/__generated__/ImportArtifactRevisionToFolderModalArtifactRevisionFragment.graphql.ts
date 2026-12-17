/**
 * @generated SignedSource<<42ee91cba596640283b332849b30dc0b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ImportArtifactRevisionToFolderModalArtifactRevisionFragment$data = ReadonlyArray<{
  readonly fieldId: string;
  readonly id: string;
  readonly version: string;
  readonly " $fragmentType": "ImportArtifactRevisionToFolderModalArtifactRevisionFragment";
}>;
export type ImportArtifactRevisionToFolderModalArtifactRevisionFragment$key = ReadonlyArray<{
  readonly " $data"?: ImportArtifactRevisionToFolderModalArtifactRevisionFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderModalArtifactRevisionFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ImportArtifactRevisionToFolderModalArtifactRevisionFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "THROW"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fieldId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "version",
      "storageKey": null
    }
  ],
  "type": "ArtifactRevision",
  "abstractKey": null
};

(node as any).hash = "27e858346d36b0b40731816e11bceca4";

export default node;
