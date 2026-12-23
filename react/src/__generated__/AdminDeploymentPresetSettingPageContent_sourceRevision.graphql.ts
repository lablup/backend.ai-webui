/**
 * @generated SignedSource<<805ae77994f34d65cf2934b000bf752d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AdminDeploymentPresetSettingPageContent_sourceRevision$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly deployment: {
    readonly name: string;
    readonly openToPublic: boolean;
    readonly replicaCount: number;
  } | null | undefined;
  readonly environ: unknown;
  readonly imageId: string | null | undefined;
  readonly modelDefinition: unknown | null | undefined;
  readonly presetValues: ReadonlyArray<{
    readonly runtimeVariantPresetId: string | null | undefined;
    readonly value: string;
  }>;
  readonly resourceOpts: unknown;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly revisionNumber: number;
  readonly runtimeVariantId: string | null | undefined;
  readonly " $fragmentType": "AdminDeploymentPresetSettingPageContent_sourceRevision";
};
export type AdminDeploymentPresetSettingPageContent_sourceRevision$key = {
  readonly " $data"?: AdminDeploymentPresetSettingPageContent_sourceRevision$data;
  readonly " $fragmentSpreads": FragmentRefs<"AdminDeploymentPresetSettingPageContent_sourceRevision">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AdminDeploymentPresetSettingPageContent_sourceRevision",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "revisionNumber",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "imageId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterMode",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "clusterSize",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resourceOpts",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceSlotQuantity",
      "kind": "LinkedField",
      "name": "resourceSlots",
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
          "name": "quantity",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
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
      "name": "modelDefinition",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Deployment",
      "kind": "LinkedField",
      "name": "deployment",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "openToPublic",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "replicaCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "DeploymentRevision",
  "abstractKey": null
};

(node as any).hash = "102d336e55b8a25fe81f65490592a3eb";

export default node;
