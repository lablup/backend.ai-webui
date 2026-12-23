/**
 * @generated SignedSource<<eaaf6857cb1df271223b0e4444136715>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIModelDeploymentNodesFragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly currentRevision?: {
    readonly id: string;
    readonly modelMountConfig: {
      readonly vfolder: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
    } | null | undefined;
    readonly revisionNumber: number;
  } | null | undefined;
  readonly currentRevisionId: string | null | undefined;
  readonly desiredReplicaCount: number | null | undefined;
  readonly desiredState: DeploymentDesiredState;
  readonly domain?: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly entityId: string;
  readonly entityLabels?: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
  };
  readonly id: string;
  readonly name: string;
  readonly openToPublic?: boolean;
  readonly ownerInfo?: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIDeploymentOwnerInfo_deployment">;
  } | null | undefined;
  readonly project?: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly projectId?: string;
  readonly replicaCount: number;
  readonly resourceGroup: {
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly runningReplicas: {
    readonly totalCount: number;
  };
  readonly servingRevision?: {
    readonly id: string;
    readonly image: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
    } | null | undefined;
    readonly ports: ReadonlyArray<{
      readonly port: number;
    }>;
  } | null | undefined;
  readonly state: DeploymentState;
  readonly strategy?: string;
  readonly updatedAt: string;
  readonly url?: string | null | undefined;
  readonly " $fragmentType": "BAIModelDeploymentNodesFragment";
}>;
export type BAIModelDeploymentNodesFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIModelDeploymentNodesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodesFragment">;
}>;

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
  "argumentDefinitions": [
    {
      "defaultValue": true,
      "kind": "LocalArgument",
      "name": "withDetails"
    },
    {
      "defaultValue": false,
      "kind": "LocalArgument",
      "name": "withImage"
    }
  ],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIModelDeploymentNodesFragment",
  "selections": [
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "desiredState",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "currentRevisionId",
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
      "args": null,
      "kind": "ScalarField",
      "name": "desiredReplicaCount",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourceGroup",
      "kind": "LinkedField",
      "name": "resourceGroup",
      "plural": false,
      "selections": (v2/*: any*/),
      "storageKey": null
    },
    {
      "alias": "runningReplicas",
      "args": [
        {
          "kind": "Literal",
          "name": "filter",
          "value": {
            "state": {
              "equals": "RUNNING"
            }
          }
        }
      ],
      "concreteType": "ReplicaPage",
      "kind": "LinkedField",
      "name": "replicas",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}})"
    },
    {
      "condition": "withDetails",
      "kind": "Condition",
      "passingValue": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "projectId",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Project",
          "kind": "LinkedField",
          "name": "project",
          "plural": false,
          "selections": (v2/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Domain",
          "kind": "LinkedField",
          "name": "domain",
          "plural": false,
          "selections": (v2/*: any*/),
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "url",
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
          "name": "strategy",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "DeploymentRevision",
          "kind": "LinkedField",
          "name": "currentRevision",
          "plural": false,
          "selections": [
            (v0/*: any*/),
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
                  "selections": (v2/*: any*/),
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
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
                  "key": "ASC"
                }
              ]
            }
          ],
          "concreteType": "EntityLabelPage",
          "kind": "LinkedField",
          "name": "entityLabels",
          "plural": false,
          "selections": [
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "BAIEntityLabelTokensFragment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "BAIEntityLabelSettingModalFragment"
            }
          ],
          "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
        },
        {
          "fragment": {
            "kind": "InlineFragment",
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIDeploymentOwnerInfo_deployment"
              }
            ],
            "type": "Deployment",
            "abstractKey": null
          },
          "kind": "AliasedInlineFragmentSpread",
          "name": "ownerInfo"
        }
      ]
    },
    {
      "condition": "withImage",
      "kind": "Condition",
      "passingValue": true,
      "selections": [
        {
          "alias": "servingRevision",
          "args": null,
          "concreteType": "DeploymentRevision",
          "kind": "LinkedField",
          "name": "currentRevision",
          "plural": false,
          "selections": [
            (v0/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Image",
              "kind": "LinkedField",
              "name": "image",
              "plural": false,
              "selections": [
                (v0/*: any*/),
                {
                  "args": null,
                  "kind": "FragmentSpread",
                  "name": "BAIImageNodeSimpleTagV2Fragment"
                }
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "DeploymentRevisionPort",
              "kind": "LinkedField",
              "name": "ports",
              "plural": true,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "port",
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ]
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "818f6160729cd86be08764e7086676b2";

export default node;
