/**
 * @generated SignedSource<<ebef569588a9e83780f3292356d6648a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIModelDeploymentNodes_modelDeployments$data = ReadonlyArray<{
  readonly currentRevision: {
    readonly id: string;
    readonly modelMountConfig: {
      readonly vfolder: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
    };
    readonly runtimeVariant: {
      readonly id: string;
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
  readonly entityId: string;
  readonly " $fragmentType": "BAIModelDeploymentNodes_modelDeployments";
}>;
export type BAIModelDeploymentNodes_modelDeployments$key = ReadonlyArray<{
  readonly " $data"?: BAIModelDeploymentNodes_modelDeployments$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodes_modelDeployments">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = [
  (v0/*: any*/),
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "name",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIModelDeploymentNodes_modelDeployments",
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
      "concreteType": "ModelRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "ModelMountConfig",
          "kind": "LinkedField",
          "name": "modelMountConfig",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "VFolder",
              "kind": "LinkedField",
              "name": "vfolder",
              "plural": false,
              "selections": (v1/*: any*/),
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "RuntimeVariant",
          "kind": "LinkedField",
          "name": "runtimeVariant",
          "plural": false,
          "selections": (v1/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};
})();

(node as any).hash = "14389fc9e179b96a9be037a52278e5d6";

export default node;
