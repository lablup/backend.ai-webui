/**
 * @generated SignedSource<<6134058722ab3b223f2f05566531e1ba>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelCardDeployModalFragment$data = {
  readonly availablePresets: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly runtimeVariant: {
        readonly name: string;
      } | null | undefined;
      readonly runtimeVariantId: string;
      readonly " $fragmentSpreads": FragmentRefs<"DeploymentPresetDetailModalFragment">;
    }>;
    readonly totalCount: number;
  };
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly vfolderId: string;
  readonly " $fragmentType": "ModelCardDeployModalFragment";
};
export type ModelCardDeployModalFragment$key = {
  readonly " $data"?: ModelCardDeployModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelCardDeployModalFragment">;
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
  "name": "ModelCardDeployModalFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "vfolderId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "rank": "ASC"
            }
          ]
        }
      ],
      "concreteType": "DeploymentRevisionPresetPage",
      "kind": "LinkedField",
      "name": "availablePresets",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "DeploymentRevisionPreset",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            (v0/*: any*/),
            (v1/*: any*/),
            (v2/*: any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "runtimeVariantId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "RuntimeVariant",
              "kind": "LinkedField",
              "name": "runtimeVariant",
              "plural": false,
              "selections": [
                (v2/*: any*/)
              ],
              "storageKey": null
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentPresetDetailModalFragment"
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": "availablePresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
    }
  ],
  "type": "ModelCard",
  "abstractKey": null
};
})();

(node as any).hash = "7f3f73b40ca28eaf5fe4b275454a2477";

export default node;
