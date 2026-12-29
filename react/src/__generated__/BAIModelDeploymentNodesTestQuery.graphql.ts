/**
 * @generated SignedSource<<b6aea56fb23d31ac9359fa517524b109>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIModelDeploymentNodesTestQuery$variables = Record<PropertyKey, never>;
export type BAIModelDeploymentNodesTestQuery$data = {
  readonly scopedDeployments: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodesFragment">;
    }>;
  };
  readonly scopedModelDeployments: {
    readonly items: ReadonlyArray<{
      readonly " $fragmentSpreads": FragmentRefs<"BAIModelDeploymentNodes_modelDeployments">;
    }>;
  };
};
export type BAIModelDeploymentNodesTestQuery = {
  response: BAIModelDeploymentNodesTestQuery$data;
  variables: BAIModelDeploymentNodesTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "kind": "Literal",
    "name": "scope",
    "value": {
      "projectIds": [
        "project-id"
      ]
    }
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
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = [
  (v1/*: any*/),
  (v3/*: any*/)
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "BAIModelDeploymentNodesTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentPage",
        "kind": "LinkedField",
        "name": "scopedDeployments",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIModelDeploymentNodesFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "scopedDeployments(scope:{\"projectIds\":[\"project-id\"]})"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelDeploymentPage",
        "kind": "LinkedField",
        "name": "scopedModelDeployments",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "BAIModelDeploymentNodes_modelDeployments"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "scopedModelDeployments(scope:{\"projectIds\":[\"project-id\"]})"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "BAIModelDeploymentNodesTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "DeploymentPage",
        "kind": "LinkedField",
        "name": "scopedDeployments",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Deployment",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v1/*: any*/),
              (v2/*: any*/),
              (v3/*: any*/),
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
                "selections": (v4/*: any*/),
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
                "selections": (v4/*: any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "Domain",
                "kind": "LinkedField",
                "name": "domain",
                "plural": false,
                "selections": (v4/*: any*/),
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
                  (v1/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "revisionNumber",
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
                    "alias": null,
                    "args": null,
                    "concreteType": "EntityLabel",
                    "kind": "LinkedField",
                    "name": "items",
                    "plural": true,
                    "selections": [
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "key",
                        "storageKey": null
                      },
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "value",
                        "storageKey": null
                      },
                      (v1/*: any*/),
                      {
                        "alias": null,
                        "args": null,
                        "kind": "ScalarField",
                        "name": "fieldId",
                        "storageKey": null
                      }
                    ],
                    "storageKey": null
                  }
                ],
                "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "User",
                "kind": "LinkedField",
                "name": "creator",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "username",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "fullName",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "scopedDeployments(scope:{\"projectIds\":[\"project-id\"]})"
      },
      {
        "alias": null,
        "args": (v0/*: any*/),
        "concreteType": "ModelDeploymentPage",
        "kind": "LinkedField",
        "name": "scopedModelDeployments",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ModelDeployment",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ModelRevision",
                "kind": "LinkedField",
                "name": "currentRevision",
                "plural": false,
                "selections": [
                  (v1/*: any*/),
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
                        "selections": (v4/*: any*/),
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
                    "selections": (v4/*: any*/),
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              (v1/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "scopedModelDeployments(scope:{\"projectIds\":[\"project-id\"]})"
      }
    ]
  },
  "params": {
    "cacheID": "01029749c77193d1c6b01b443da6de34",
    "id": null,
    "metadata": {},
    "name": "BAIModelDeploymentNodesTestQuery",
    "operationKind": "query",
    "text": "query BAIModelDeploymentNodesTestQuery {\n  scopedDeployments(scope: {projectIds: [\"project-id\"]}) {\n    items {\n      ...BAIModelDeploymentNodesFragment\n      id\n    }\n  }\n  scopedModelDeployments(scope: {projectIds: [\"project-id\"]}) {\n    items {\n      ...BAIModelDeploymentNodes_modelDeployments\n      id\n    }\n  }\n}\n\nfragment BAIDeploymentOwnerInfo_deployment on Deployment {\n  id\n  creator {\n    id\n    email\n    username\n    fullName\n  }\n}\n\nfragment BAIEntityLabelSettingModalFragment on EntityLabelPage {\n  items {\n    fieldId\n    key\n    value\n    id\n  }\n}\n\nfragment BAIEntityLabelTokensFragment on EntityLabelPage {\n  items {\n    key\n    value\n    id\n  }\n}\n\nfragment BAIModelDeploymentNodesFragment on Deployment {\n  id\n  entityId\n  name\n  state\n  desiredState\n  currentRevisionId\n  replicaCount\n  desiredReplicaCount\n  createdAt\n  updatedAt\n  resourceGroup {\n    id\n    name\n  }\n  runningReplicas: replicas(filter: {state: {equals: RUNNING}}) {\n    totalCount\n  }\n  projectId\n  project {\n    id\n    name\n  }\n  domain {\n    id\n    name\n  }\n  url\n  openToPublic\n  strategy\n  currentRevision {\n    id\n    revisionNumber\n  }\n  entityLabels(orderBy: [{key: ASC}], limit: 100) {\n    ...BAIEntityLabelTokensFragment\n    ...BAIEntityLabelSettingModalFragment\n  }\n  ...BAIDeploymentOwnerInfo_deployment\n}\n\nfragment BAIModelDeploymentNodes_modelDeployments on ModelDeployment {\n  entityId\n  currentRevision {\n    id\n    modelMountConfig {\n      vfolder {\n        id\n        name\n      }\n    }\n    runtimeVariant {\n      id\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3eef0ed210399ebcfca227cc66bdd3e8";

export default node;
