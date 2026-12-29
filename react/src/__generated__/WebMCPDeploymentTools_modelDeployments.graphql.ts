/**
 * @generated SignedSource<<e95bd1780f4fc73dde3fa02a15ab8c0b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type WebMCPDeploymentTools_modelDeployments$data = ReadonlyArray<{
  readonly currentRevision: {
    readonly modelMountConfig: {
      readonly vfolder: {
        readonly name: string;
      } | null | undefined;
    };
  } | null | undefined;
  readonly entityId: string;
  readonly " $fragmentType": "WebMCPDeploymentTools_modelDeployments";
}>;
export type WebMCPDeploymentTools_modelDeployments$key = ReadonlyArray<{
  readonly " $data"?: WebMCPDeploymentTools_modelDeployments$data;
  readonly " $fragmentSpreads": FragmentRefs<"WebMCPDeploymentTools_modelDeployments">;
}>;

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "WebMCPDeploymentTools_modelDeployments",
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
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};

(node as any).hash = "97de37c756866f997543544497ac3f15";

export default node;
