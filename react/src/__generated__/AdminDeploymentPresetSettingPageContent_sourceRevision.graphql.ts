/**
 * @generated SignedSource<<802f46fba3e42a8355da354ddec617a0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AdminDeploymentPresetSettingPageContent_sourceRevision$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly deployment: {
    readonly managedBy: DeploymentManager | null | undefined;
    readonly name: string;
    readonly openToPublic: boolean;
    readonly replicaCount: number;
  } | null | undefined;
  readonly environ: unknown;
  readonly imageId: string | null | undefined;
  readonly resourceOpts: unknown;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly revisionNumber: number;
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
      "name": "environ",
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
          "name": "managedBy",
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

(node as any).hash = "2dfa3371dbbb4e3d3bea66dc2fff77c6";

export default node;
