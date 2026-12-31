/**
 * @generated SignedSource<<65542de5e4ea228b8d8fce0d435961dd>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AdminDeploymentPresetSettingPageContent_sourceRevision$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly deployment: {
    readonly ingressFrontends: {
      readonly items: ReadonlyArray<{
        readonly ingressGatewayGroupId: string;
        readonly state: IngressFrontendState;
        readonly targetPort: number | null | undefined;
      }>;
    };
    readonly managedBy: DeploymentManager | null | undefined;
    readonly name: string;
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
          "name": "replicaCount",
          "storageKey": null
        },
        {
          "alias": null,
          "args": [
            {
              "kind": "Literal",
              "name": "limit",
              "value": 100
            }
          ],
          "concreteType": "IngressFrontendPage",
          "kind": "LinkedField",
          "name": "ingressFrontends",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "IngressFrontend",
              "kind": "LinkedField",
              "name": "items",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "targetPort",
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "ingressGatewayGroupId",
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "state",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": "ingressFrontends(limit:100)"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "DeploymentRevision",
  "abstractKey": null
};

(node as any).hash = "7cb1df98976dccc9c3fe8c9cd7d46486";

export default node;
