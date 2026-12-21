/**
 * @generated SignedSource<<799a42f08c50fdb08277b0337b73157c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentSummaryCard_deployment$data = {
  readonly accessTokens: {
    readonly count: number;
  } | null | undefined;
  readonly availableReplicas: {
    readonly count: number;
  } | null | undefined;
  readonly currentRevision: {
    readonly id: string;
    readonly modelRuntimeConfig: {
      readonly runtimeVariant: {
        readonly name: string;
      } | null | undefined;
    };
    readonly revisionNumber: number;
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
  } | null | undefined;
  readonly deployingRevision: {
    readonly id: string;
    readonly revisionNumber: number;
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionDetail_revision">;
  } | null | undefined;
  readonly expiredAccessTokens: {
    readonly count: number;
  } | null | undefined;
  readonly expiringAccessTokens: {
    readonly edges: ReadonlyArray<{
      readonly node: {
        readonly expiresAt: string | null | undefined;
        readonly id: string;
      };
    }>;
  } | null | undefined;
  readonly networkAccess: {
    readonly endpointUrl: string | null | undefined;
    readonly openToPublic: boolean;
  };
  readonly replicaState: {
    readonly desiredReplicaCount: number;
  };
  readonly " $fragmentType": "DeploymentSummaryCard_deployment";
};
export type DeploymentSummaryCard_deployment$key = {
  readonly " $data"?: DeploymentSummaryCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentSummaryCard_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "count",
    "storageKey": null
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "revisionNumber",
  "storageKey": null
},
v3 = {
  "args": null,
  "kind": "FragmentSpread",
  "name": "DeploymentRevisionDetail_revision"
};
return {
  "argumentDefinitions": [
    {
      "defaultValue": null,
      "kind": "LocalArgument",
      "name": "now"
    }
  ],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentSummaryCard_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelDeploymentNetworkAccess",
      "kind": "LinkedField",
      "name": "networkAccess",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "endpointUrl",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "openToPublic",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ReplicaState",
      "kind": "LinkedField",
      "name": "replicaState",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "desiredReplicaCount",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": "availableReplicas",
      "args": [
        {
          "kind": "Literal",
          "name": "filter",
          "value": {
            "healthStatus": {
              "in": [
                "HEALTHY",
                "NOT_CHECKED"
              ]
            },
            "status": {
              "equals": "RUNNING"
            }
          }
        }
      ],
      "concreteType": "ModelReplicaConnection",
      "kind": "LinkedField",
      "name": "replicas",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": "replicas(filter:{\"healthStatus\":{\"in\":[\"HEALTHY\",\"NOT_CHECKED\"]},\"status\":{\"equals\":\"RUNNING\"}})"
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": [
        (v1/*: any*/),
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "ModelRuntimeConfig",
          "kind": "LinkedField",
          "name": "modelRuntimeConfig",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "RuntimeVariant",
              "kind": "LinkedField",
              "name": "runtimeVariant",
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
        },
        (v3/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelRevision",
      "kind": "LinkedField",
      "name": "deployingRevision",
      "plural": false,
      "selections": [
        (v1/*: any*/),
        (v2/*: any*/),
        (v3/*: any*/)
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "AccessTokenConnection",
      "kind": "LinkedField",
      "name": "accessTokens",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": "expiredAccessTokens",
      "args": [
        {
          "fields": [
            {
              "fields": [
                {
                  "kind": "Variable",
                  "name": "before",
                  "variableName": "now"
                }
              ],
              "kind": "ObjectValue",
              "name": "expiresAt"
            }
          ],
          "kind": "ObjectValue",
          "name": "filter"
        }
      ],
      "concreteType": "AccessTokenConnection",
      "kind": "LinkedField",
      "name": "accessTokens",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": "expiringAccessTokens",
      "args": [
        {
          "fields": [
            {
              "fields": [
                {
                  "kind": "Variable",
                  "name": "after",
                  "variableName": "now"
                }
              ],
              "kind": "ObjectValue",
              "name": "expiresAt"
            }
          ],
          "kind": "ObjectValue",
          "name": "filter"
        },
        {
          "kind": "Literal",
          "name": "limit",
          "value": 1
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "direction": "ASC",
              "field": "EXPIRES_AT"
            }
          ]
        }
      ],
      "concreteType": "AccessTokenConnection",
      "kind": "LinkedField",
      "name": "accessTokens",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "AccessTokenEdge",
          "kind": "LinkedField",
          "name": "edges",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "AccessToken",
              "kind": "LinkedField",
              "name": "node",
              "plural": false,
              "selections": [
                (v1/*: any*/),
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "expiresAt",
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
})();

(node as any).hash = "84cdf51e8ca4ef8c4d68ce1ec760bae7";

export default node;
