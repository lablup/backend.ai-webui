/**
 * @generated SignedSource<<df5f69be30c0788e802a21a1a6d77f72>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ModelDeploymentSummary_deployment$data = {
  readonly currentRevision: {
    readonly modelMountConfig: {
      readonly vfolder: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly vfolderId: string | null | undefined;
    } | null | undefined;
    readonly revisionPreset: {
      readonly name: string;
    } | null | undefined;
    readonly runtimeVariant: {
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
  readonly targetRevision: {
    readonly modelMountConfig: {
      readonly vfolder: {
        readonly entityId: string;
        readonly name: string;
      } | null | undefined;
      readonly vfolderId: string | null | undefined;
    } | null | undefined;
    readonly revisionPreset: {
      readonly name: string;
    } | null | undefined;
    readonly runtimeVariant: {
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
  readonly " $fragmentType": "ModelDeploymentSummary_deployment";
};
export type ModelDeploymentSummary_deployment$key = {
  readonly " $data"?: ModelDeploymentSummary_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ModelDeploymentSummary_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = [
  (v0/*: any*/)
],
v2 = [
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
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          (v0/*: any*/)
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
    "selections": (v1/*: any*/),
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "DeploymentRevisionPreset",
    "kind": "LinkedField",
    "name": "revisionPreset",
    "plural": false,
    "selections": (v1/*: any*/),
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ModelDeploymentSummary_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "targetRevision",
      "plural": false,
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentEndpointCard_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "30bc30c71d444c670e4c4ff4c4461e59";

export default node;
