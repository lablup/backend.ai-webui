/**
 * @generated SignedSource<<b8782296e969ea73006145ec80d4802f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ProjectResourceGroupWarningIconFragment$data = {
  readonly project: {
    readonly domainId: string;
  } | null | undefined;
  readonly projectId: string;
  readonly resourceGroup: {
    readonly name: string;
  } | null | undefined;
  readonly resourceGroupId: string;
  readonly " $fragmentType": "ProjectResourceGroupWarningIconFragment";
};
export type ProjectResourceGroupWarningIconFragment$key = {
  readonly " $data"?: ProjectResourceGroupWarningIconFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ProjectResourceGroupWarningIconFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ProjectResourceGroupWarningIconFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceGroupId",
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
          "name": "domainId",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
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
  "type": "ProjectFairShare",
  "abstractKey": null
};

(node as any).hash = "1d7500feadbd97cb2b32e0c357a0e5f4";

export default node;
