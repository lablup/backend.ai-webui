/**
 * @generated SignedSource<<91853e18a68dbfff094d417a64a4afce>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs, Result } from "relay-runtime";
export type DeploymentDesiredState = "READY" | "TERMINATED" | "%future added value";
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
export type DeploymentState = "DEPLOYING" | "PENDING" | "READY" | "ROLLING_BACK" | "TERMINATED" | "TERMINATING" | "%future added value";
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type DeploymentDetailPageQuery$variables = {
  deploymentId: string;
};
export type DeploymentDetailPageQuery$data = {
  readonly deployment: Result<{
    readonly addresses: {
      readonly items: ReadonlyArray<{
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
        readonly state: IngressFrontendState;
        readonly url: string | null | undefined;
      }>;
    };
    readonly currentRevisionId: string | null | undefined;
    readonly desiredReplicaCount: number | null | undefined;
    readonly desiredState: DeploymentDesiredState;
    readonly id: string;
    readonly ingressFrontends: {
      readonly totalCount: number;
    };
    readonly managedBy: DeploymentManager | null | undefined;
    readonly name: string;
    readonly openToPublic: boolean;
    readonly project: {
      readonly name: string;
    } | null | undefined;
    readonly projectId: string;
    readonly replicaCount: number;
    readonly runningReplicas: {
      readonly totalCount: number;
    };
    readonly state: DeploymentState;
    readonly targetRevisionId: string | null | undefined;
    readonly url: string | null | undefined;
    readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddRevisionModal_deployment" | "DeploymentAddressesTab_deployment" | "DeploymentAutoScalingCard_deployment" | "DeploymentBasicInfoCard_deployment" | "DeploymentLogButton_deployment" | "DeploymentReplicasCard_deployment" | "DeploymentRevisionCard_deployment" | "GeneralDeploymentModal_deployment" | "GeneralDeploymentSummary_deployment" | "ModelDeploymentSummary_deployment">;
  } | null | undefined, unknown>;
};
export type DeploymentDetailPageQuery = {
  response: DeploymentDetailPageQuery$data;
  variables: DeploymentDetailPageQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "deploymentId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "deploymentId"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
  "storageKey": null
},
v6 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "projectId",
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "url",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "openToPublic",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "replicaCount",
  "storageKey": null
},
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredReplicaCount",
  "storageKey": null
},
v11 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "currentRevisionId",
  "storageKey": null
},
v12 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "targetRevisionId",
  "storageKey": null
},
v13 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "managedBy",
  "storageKey": null
},
v14 = {
  "kind": "Literal",
  "name": "filter",
  "value": {
    "state": {
      "equals": "RUNNING"
    }
  }
},
v15 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
],
v16 = {
  "alias": "runningReplicas",
  "args": [
    (v14/*: any*/)
  ],
  "concreteType": "ReplicaPage",
  "kind": "LinkedField",
  "name": "replicas",
  "plural": false,
  "selections": (v15/*: any*/),
  "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}})"
},
v17 = {
  "alias": null,
  "args": null,
  "concreteType": "IngressFrontendPage",
  "kind": "LinkedField",
  "name": "ingressFrontends",
  "plural": false,
  "selections": (v15/*: any*/),
  "storageKey": null
},
v18 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v19 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "createdAt": "DESC"
    }
  ]
},
v20 = {
  "alias": "addresses",
  "args": [
    (v18/*: any*/),
    (v19/*: any*/)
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
        (v7/*: any*/),
        (v4/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "ingressGatewayGroupPurpose",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "storageKey": "ingressFrontends(limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
},
v21 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v22 = [
  (v3/*: any*/),
  (v2/*: any*/)
],
v23 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v24 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "value",
  "storageKey": null
},
v25 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v26 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v27 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "fieldId",
  "storageKey": null
},
v28 = [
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
    "concreteType": "Image",
    "kind": "LinkedField",
    "name": "image",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "architecture",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "registryHost",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "image",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "tag",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "ImageLabel",
        "kind": "LinkedField",
        "name": "labels",
        "plural": true,
        "selections": [
          (v23/*: any*/),
          (v24/*: any*/)
        ],
        "storageKey": null
      },
      (v2/*: any*/),
      (v21/*: any*/),
      (v3/*: any*/)
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "startupCommand",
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
      (v25/*: any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "protocol",
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "DeploymentHealthCheck",
    "kind": "LinkedField",
    "name": "healthCheck",
    "plural": false,
    "selections": [
      (v25/*: any*/),
      (v26/*: any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "interval",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxRetries",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "initialDelay",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "maxWaitTime",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "expectedStatusCode",
        "storageKey": null
      }
    ],
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "concreteType": "DeploymentMetricsEndpoint",
    "kind": "LinkedField",
    "name": "metricsEndpoint",
    "plural": false,
    "selections": [
      (v25/*: any*/),
      (v26/*: any*/)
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
    "concreteType": "DeploymentRevisionMount",
    "kind": "LinkedField",
    "name": "mounts",
    "plural": true,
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
        "kind": "ScalarField",
        "name": "mountDestination",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "mountPermission",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "subpath",
        "storageKey": null
      }
    ],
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
    "name": "resourceOpts",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "bootstrapScript",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "callbackUrl",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "terminationGracePeriod",
    "storageKey": null
  },
  (v2/*: any*/),
  (v27/*: any*/),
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
    "name": "createdAt",
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DeploymentDetailPageQuery",
    "selections": [
      {
        "kind": "CatchField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "Deployment",
          "kind": "LinkedField",
          "name": "deployment",
          "plural": false,
          "selections": [
            (v2/*: any*/),
            (v3/*: any*/),
            (v4/*: any*/),
            (v5/*: any*/),
            (v6/*: any*/),
            (v7/*: any*/),
            (v8/*: any*/),
            (v9/*: any*/),
            (v10/*: any*/),
            (v11/*: any*/),
            (v12/*: any*/),
            (v13/*: any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Project",
              "kind": "LinkedField",
              "name": "project",
              "plural": false,
              "selections": [
                (v3/*: any*/)
              ],
              "storageKey": null
            },
            (v16/*: any*/),
            (v17/*: any*/),
            (v20/*: any*/),
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentAddRevisionModal_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "GeneralDeploymentModal_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentBasicInfoCard_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentRevisionCard_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentReplicasCard_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentAutoScalingCard_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "ModelDeploymentSummary_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "GeneralDeploymentSummary_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentLogButton_deployment"
            },
            {
              "args": null,
              "kind": "FragmentSpread",
              "name": "DeploymentAddressesTab_deployment"
            }
          ],
          "storageKey": null
        },
        "to": "RESULT"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DeploymentDetailPageQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Deployment",
        "kind": "LinkedField",
        "name": "deployment",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
          (v6/*: any*/),
          (v7/*: any*/),
          (v8/*: any*/),
          (v9/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/),
          (v12/*: any*/),
          (v13/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "Project",
            "kind": "LinkedField",
            "name": "project",
            "plural": false,
            "selections": [
              (v3/*: any*/),
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "type",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v16/*: any*/),
          (v17/*: any*/),
          (v20/*: any*/),
          (v21/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "User",
            "kind": "LinkedField",
            "name": "creator",
            "plural": false,
            "selections": [
              (v21/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "email",
                "storageKey": null
              },
              (v2/*: any*/)
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "resourceGroup",
            "plural": false,
            "selections": (v22/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourceGroupId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "currentRevision",
            "plural": false,
            "selections": (v28/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevision",
            "kind": "LinkedField",
            "name": "targetRevision",
            "plural": false,
            "selections": (v28/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "Domain",
            "kind": "LinkedField",
            "name": "domain",
            "plural": false,
            "selections": (v22/*: any*/),
            "storageKey": null
          },
          {
            "alias": null,
            "args": [
              (v18/*: any*/),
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
                "alias": null,
                "args": null,
                "concreteType": "EntityLabel",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  (v23/*: any*/),
                  (v24/*: any*/),
                  (v2/*: any*/),
                  (v27/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "tags",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "domainId",
            "storageKey": null
          },
          {
            "alias": "logReplicas",
            "args": [
              (v14/*: any*/),
              (v18/*: any*/),
              (v19/*: any*/)
            ],
            "concreteType": "ReplicaPage",
            "kind": "LinkedField",
            "name": "replicas",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "Replica",
                "kind": "LinkedField",
                "name": "items",
                "plural": true,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "Session",
                    "kind": "LinkedField",
                    "name": "session",
                    "plural": false,
                    "selections": [
                      (v21/*: any*/),
                      (v3/*: any*/),
                      (v2/*: any*/)
                    ],
                    "storageKey": null
                  },
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": "replicas(filter:{\"state\":{\"equals\":\"RUNNING\"}},limit:100,orderBy:[{\"createdAt\":\"DESC\"}])"
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "a86fd79b8b96ecf5617189891955ab40",
    "id": null,
    "metadata": {},
    "name": "DeploymentDetailPageQuery",
    "operationKind": "query",
    "text": "query DeploymentDetailPageQuery(\n  $deploymentId: UUID!\n) {\n  deployment(id: $deploymentId) {\n    id\n    name\n    state\n    desiredState\n    projectId\n    url\n    openToPublic\n    replicaCount\n    desiredReplicaCount\n    currentRevisionId\n    targetRevisionId\n    managedBy\n    project {\n      name\n      id\n    }\n    runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n      totalCount\n    }\n    ingressFrontends {\n      totalCount\n    }\n    addresses: ingressFrontends(limit: 100, orderBy: [{createdAt: DESC}]) {\n      items {\n        url\n        state\n        ingressGatewayGroupPurpose\n      }\n    }\n    ...DeploymentAddRevisionModal_deployment\n    ...GeneralDeploymentModal_deployment\n    ...DeploymentBasicInfoCard_deployment\n    ...DeploymentRevisionCard_deployment\n    ...DeploymentReplicasCard_deployment\n    ...DeploymentAutoScalingCard_deployment\n    ...ModelDeploymentSummary_deployment\n    ...GeneralDeploymentSummary_deployment\n    ...DeploymentLogButton_deployment\n    ...DeploymentAddressesTab_deployment\n  }\n}\n\nfragment BAIDeploymentTagTokens_deployment on Deployment {\n  tags\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment DeploymentAddRevisionModal_deployment on Deployment {\n  id\n  entityId\n  projectId\n  project {\n    name\n    type\n    id\n  }\n  creator {\n    entityId\n    email\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n}\n\nfragment DeploymentAddressesTab_deployment on Deployment {\n  project {\n    name\n    id\n  }\n}\n\nfragment DeploymentAutoScalingCard_deployment on Deployment {\n  entityId\n  state\n  desiredState\n  creator {\n    email\n    id\n  }\n}\n\nfragment DeploymentBasicInfoCard_deployment on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  targetRevisionId\n  projectId\n  managedBy\n  replicaCount\n  desiredReplicaCount\n  project {\n    name\n    id\n  }\n  domain {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...DeploymentSettingModal_deployment\n  ...BAIDeploymentTagTokens_deployment\n}\n\nfragment DeploymentCurrentRevisionTab_deployment on Deployment {\n  id\n  entityId\n  managedBy\n  currentRevision {\n    id\n    fieldId\n    revisionNumber\n    ...DeploymentRevisionDetail_revision\n  }\n  targetRevision {\n    id\n    fieldId\n    revisionNumber\n    ...DeploymentRevisionDetail_revision\n  }\n}\n\nfragment DeploymentEndpointCard_deployment on Deployment {\n  url\n  openToPublic\n}\n\nfragment DeploymentLogButton_deployment on Deployment {\n  logReplicas: replicas(filter: {state: {equals: RUNNING}}, orderBy: [{createdAt: DESC}], limit: 100) {\n    items {\n      session {\n        entityId\n        name\n        id\n      }\n      id\n    }\n  }\n}\n\nfragment DeploymentReplicasCard_deployment on Deployment {\n  entityId\n  managedBy\n}\n\nfragment DeploymentRevisionCard_deployment on Deployment {\n  id\n  entityId\n  projectId\n  domainId\n  ...DeploymentCurrentRevisionTab_deployment\n  ...DeploymentRevisionHistoryTab_deployment\n}\n\nfragment DeploymentRevisionDetail_revision on DeploymentRevision {\n  id\n  fieldId\n  revisionNumber\n  createdAt\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  image {\n    id\n    entityId\n    ...BAIImageNodeSimpleTagV2Fragment\n  }\n}\n\nfragment DeploymentRevisionHistoryTab_deployment on Deployment {\n  id\n  entityId\n  state\n  desiredState\n  projectId\n  managedBy\n  ...DeploymentAddRevisionModal_deployment\n  ...GeneralDeploymentModal_deployment\n}\n\nfragment DeploymentSettingModal_deployment on Deployment {\n  id\n  entityId\n  name\n  tags\n  openToPublic\n  replicaCount\n  desiredReplicaCount\n  managedBy\n  resourceGroup {\n    id\n    name\n  }\n}\n\nfragment GeneralDeploymentModal_deployment on Deployment {\n  entityId\n  projectId\n  resourceGroupId\n  project {\n    name\n    id\n  }\n  resourceGroup {\n    name\n    id\n  }\n  currentRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n  targetRevision {\n    ...GeneralDeploymentModal_revision\n    id\n  }\n}\n\nfragment GeneralDeploymentModal_revision on DeploymentRevision {\n  imageId\n  image {\n    architecture\n    registryHost\n    image\n    tag\n    labels {\n      key\n      value\n    }\n    id\n  }\n  startupCommand\n  ports {\n    port\n    protocol\n  }\n  healthCheck {\n    port\n    path\n    interval\n    maxRetries\n    initialDelay\n    maxWaitTime\n    expectedStatusCode\n  }\n  metricsEndpoint {\n    port\n    path\n  }\n  environ\n  mounts {\n    vfolderId\n    mountDestination\n    mountPermission\n    subpath\n  }\n  clusterMode\n  clusterSize\n  resourceSlots {\n    slotName\n    quantity\n  }\n  resourceOpts\n  bootstrapScript\n  callbackUrl\n  terminationGracePeriod\n}\n\nfragment GeneralDeploymentSummary_deployment on Deployment {\n  currentRevision {\n    image {\n      id\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n    startupCommand\n    environ\n    mounts {\n      vfolderId\n      mountDestination\n    }\n    ports {\n      port\n      protocol\n    }\n    healthCheck {\n      path\n    }\n    id\n  }\n  targetRevision {\n    image {\n      id\n      ...BAIImageNodeSimpleTagV2Fragment\n    }\n    startupCommand\n    environ\n    mounts {\n      vfolderId\n      mountDestination\n    }\n    ports {\n      port\n      protocol\n    }\n    healthCheck {\n      path\n    }\n    id\n  }\n  ...DeploymentEndpointCard_deployment\n}\n\nfragment ModelDeploymentSummary_deployment on Deployment {\n  entityId\n  targetRevisionId\n  ...DeploymentEndpointCard_deployment\n}\n"
  }
};
})();

(node as any).hash = "6d5d7d0e61ec777e366bca01c1516795";

export default node;
