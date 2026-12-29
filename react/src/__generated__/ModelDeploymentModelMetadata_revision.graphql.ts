/**
 * @generated SignedSource<<8e22b33a6ed9d80122322ecd6f979bf7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelDeploymentModelMetadata_revision$data = {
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
  readonly " $fragmentType": "ModelDeploymentModelMetadata_revision";
};
export type ModelDeploymentModelMetadata_revision$key = {
  readonly " $data"?: ModelDeploymentModelMetadata_revision$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelDeploymentModelMetadata_revision">;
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
  "name": "ModelDeploymentModelMetadata_revision",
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

(node as any).hash = "ecf06d6b73fa9c55fa6e29538ad66a9a";

export default node;
