/**
 * @generated SignedSource<<0ec39a32196b97d54e43deb095be9c33>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AdminDeploymentPresetSettingPageContent_sourceModelRevision$data = {
  readonly environ: unknown;
  readonly modelDefinitionOverride: unknown | null | undefined;
  readonly presetValues: ReadonlyArray<{
    readonly runtimeVariantPresetId: string | null | undefined;
    readonly value: string;
  }>;
  readonly runtimeVariantId: string | null | undefined;
  readonly " $fragmentType": "AdminDeploymentPresetSettingPageContent_sourceModelRevision";
};
export type AdminDeploymentPresetSettingPageContent_sourceModelRevision$key = {
  readonly " $data"?: AdminDeploymentPresetSettingPageContent_sourceModelRevision$data;
  readonly " $fragmentSpreads": FragmentRefs<"AdminDeploymentPresetSettingPageContent_sourceModelRevision">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AdminDeploymentPresetSettingPageContent_sourceModelRevision",
  "selections": [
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
      "kind": "ScalarField",
      "name": "environ",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevisionPresetValue",
      "kind": "LinkedField",
      "name": "presetValues",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "runtimeVariantPresetId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "value",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "modelDefinitionOverride",
      "storageKey": null
    }
  ],
  "type": "ModelRevision",
  "abstractKey": null
};

(node as any).hash = "5e4725e14eb7f8c96d574ad52f1973ce";

export default node;
