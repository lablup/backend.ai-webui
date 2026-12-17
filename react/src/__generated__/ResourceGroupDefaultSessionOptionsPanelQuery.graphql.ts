/**
 * @generated SignedSource<<833147fcecdf0f273e7871732c16d584>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupDefaultSessionOptionsPanelQuery$variables = {
  id: string;
};
export type ResourceGroupDefaultSessionOptionsPanelQuery$data = {
  readonly resourceGroup: {
    readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDefaultSessionOptionsPanelFragment">;
  } | null | undefined;
};
export type ResourceGroupDefaultSessionOptionsPanelQuery = {
  response: ResourceGroupDefaultSessionOptionsPanelQuery$data;
  variables: ResourceGroupDefaultSessionOptionsPanelQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupDefaultSessionOptionsPanelQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "ResourceGroupDefaultSessionOptionsPanelFragment"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupDefaultSessionOptionsPanelQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ResourceGroup",
        "kind": "LinkedField",
        "name": "resourceGroup",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "SchedulingProfile",
            "kind": "LinkedField",
            "name": "schedulingProfile",
            "plural": false,
            "selections": [
              (v2/*: any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "defaultPriority",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "defaultIsPreemptible",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "defaultAgentSelectionPolicy",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "handlerOptions",
                "storageKey": null
              },
              (v3/*: any*/),
              (v4/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "ResourceGroupPage",
                "kind": "LinkedField",
                "name": "resourceGroups",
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
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionProfile",
            "kind": "LinkedField",
            "name": "sessionProfile",
            "plural": false,
            "selections": [
              (v2/*: any*/),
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
                "concreteType": "SessionProfileKernel",
                "kind": "LinkedField",
                "name": "kernel",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "sharedMemory",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "concreteType": "ResourceSlotQuantity",
                    "kind": "LinkedField",
                    "name": "resources",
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
                    "name": "startupCommand",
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
                    "name": "batchTimeoutSeconds",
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
                      (v2/*: any*/),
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
                        "kind": "ScalarField",
                        "name": "architecture",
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
                    "kind": "ScalarField",
                    "name": "imageId",
                    "storageKey": null
                  }
                ],
                "storageKey": null
              },
              (v3/*: any*/),
              (v4/*: any*/)
            ],
            "storageKey": null
          },
          (v2/*: any*/),
          (v3/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "c6140c635bea995896886df3348be022",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupDefaultSessionOptionsPanelQuery",
    "operationKind": "query",
    "text": "query ResourceGroupDefaultSessionOptionsPanelQuery(\n  $id: UUID!\n) {\n  resourceGroup(id: $id) {\n    ...ResourceGroupDefaultSessionOptionsPanelFragment\n    id\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n\nfragment ResourceGroupDefaultSessionOptionsModalFragment on ResourceGroup {\n  name\n  schedulingProfile {\n    entityId\n    defaultPriority\n    defaultIsPreemptible\n    defaultAgentSelectionPolicy\n    handlerOptions\n    resourceGroups {\n      totalCount\n    }\n    id\n  }\n  sessionProfile {\n    entityId\n    clusterMode\n    kernel {\n      imageId\n      sharedMemory\n      resources {\n        slotName\n        quantity\n      }\n      startupCommand\n      bootstrapScript\n      batchTimeoutSeconds\n    }\n    id\n  }\n}\n\nfragment ResourceGroupDefaultSessionOptionsPanelFragment on ResourceGroup {\n  schedulingProfile {\n    name\n    defaultPriority\n    defaultIsPreemptible\n    defaultAgentSelectionPolicy\n    handlerOptions\n    id\n  }\n  sessionProfile {\n    name\n    clusterMode\n    kernel {\n      sharedMemory\n      resources {\n        slotName\n        quantity\n      }\n      startupCommand\n      bootstrapScript\n      batchTimeoutSeconds\n      image {\n        ...BAIImageNodeSimpleTagV2Fragment\n        id\n      }\n    }\n    id\n  }\n  ...ResourceGroupDefaultSessionOptionsModalFragment\n}\n"
  }
};
})();

(node as any).hash = "623062aa8025bd4a142b4ca1807e50ea";

export default node;
