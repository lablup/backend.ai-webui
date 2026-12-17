/**
 * @generated SignedSource<<312961a0932fc0f116a0b8fa9499efc6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelCardDrawerFragment$data = {
  readonly architecture: string | null | undefined;
  readonly author: string | null | undefined;
  readonly category: string | null | undefined;
  readonly createdAt: string;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly framework: ReadonlyArray<string>;
  readonly id: string;
  readonly label: ReadonlyArray<string>;
  readonly license: string | null | undefined;
  readonly modelVersion: string | null | undefined;
  readonly name: string;
  readonly readme: string | null | undefined;
  readonly resourceRequirements: ReadonlyArray<{
    readonly minQuantity: string;
    readonly slotName: string;
  }>;
  readonly task: string | null | undefined;
  readonly title: string | null | undefined;
  readonly updatedAt: string;
  readonly vfolder: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly " $fragmentSpreads": FragmentRefs<"VFolderNodeIdenticonV2Fragment">;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"ModelCardDeployModalFragment">;
  readonly " $fragmentType": "ModelCardDrawerFragment";
};
export type ModelCardDrawerFragment$key = {
  readonly " $data"?: ModelCardDrawerFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelCardDrawerFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ModelCardDrawerFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "title",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "author",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "description",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "task",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "category",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "architecture",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "framework",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "label",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "license",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "modelVersion",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelCardResourceRequirement",
      "kind": "LinkedField",
      "name": "resourceRequirements",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "slotName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "minQuantity",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "readme",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "VFolder",
      "kind": "LinkedField",
      "name": "vfolder",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        (v1/*: any*/),
        (v2/*: any*/),
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "VFolderNodeIdenticonV2Fragment"
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ModelCardDeployModalFragment"
    }
  ],
  "type": "ModelCard",
  "abstractKey": null
};
})();

(node as any).hash = "fc232f599af13881dabe56058dae9db5";

export default node;
