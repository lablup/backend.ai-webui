/**
 * @generated SignedSource<<ef49c1f846e5908c38a8b6c33cdff653>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ImportArtifactRevisionToFolderModalModelStoreProjectsFragment$data = ReadonlyArray<{
  readonly entityId: string;
  readonly name: string;
  readonly " $fragmentType": "ImportArtifactRevisionToFolderModalModelStoreProjectsFragment";
}>;
export type ImportArtifactRevisionToFolderModalModelStoreProjectsFragment$key = ReadonlyArray<{
  readonly " $data"?: ImportArtifactRevisionToFolderModalModelStoreProjectsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ImportArtifactRevisionToFolderModalModelStoreProjectsFragment">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ImportArtifactRevisionToFolderModalModelStoreProjectsFragment",
  "selections": [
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
  "type": "Project",
  "abstractKey": null
};

(node as any).hash = "4c7962ac93173a8e93b46d6683b9c23e";

export default node;
