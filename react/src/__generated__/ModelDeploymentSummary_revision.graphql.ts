/**
 * @generated SignedSource<<12ee9e13792df7b241004830fd9b2a36>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelDeploymentSummary_revision$data = {
  readonly id: string;
  readonly modelMountConfig: {
    readonly vfolder: {
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
    } | null | undefined;
    readonly vfolderId: string | null | undefined;
  };
  readonly revisionPreset: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly runtimeVariant: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "ModelDeploymentSummary_revision";
};
export type ModelDeploymentSummary_revision$key = {
  readonly " $data"?: ModelDeploymentSummary_revision$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelDeploymentSummary_revision">;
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
  "name": "name",
  "storageKey": null
},
v2 = [
  (v0/*: any*/),
  (v1/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ModelDeploymentSummary_revision",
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
          "kind": "ScalarField",
          "name": "vfolderId",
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
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "entityId",
              "storageKey": null
            },
            (v1/*: any*/)
          ],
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
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevisionPreset",
      "kind": "LinkedField",
      "name": "revisionPreset",
      "plural": false,
      "selections": (v2/*: any*/),
      "storageKey": null
    }
  ],
  "type": "ModelRevision",
  "abstractKey": null
};
})();

(node as any).hash = "a684f1ce5edb0d75418d776f55058b80";

export default node;
