/**
 * @generated SignedSource<<5ec9a453c5025733330e149842f14bda>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
export type UpdateSessionProfileInput = {
  clusterMode?: ClusterMode | null | undefined;
  containerMainGid?: number | null | undefined;
  containerUid?: number | null | undefined;
  interpolationDelimiters?: ReadonlyArray<ServiceArgumentInterpolationDelimiterInput> | null | undefined;
  kernel?: UpdateSessionProfileKernelInput | null | undefined;
  name?: string | null | undefined;
  supplementaryGids?: ReadonlyArray<number> | null | undefined;
  useSudo?: boolean | null | undefined;
};
export type ServiceArgumentInterpolationDelimiterInput = {
  end: string;
  start: string;
};
export type UpdateSessionProfileKernelInput = {
  batchTimeoutSeconds?: number | null | undefined;
  bootstrapScript?: string | null | undefined;
  environ?: unknown | null | undefined;
  imageId?: string | null | undefined;
  mounts?: ReadonlyArray<SessionProfileMountInput> | null | undefined;
  resources?: ReadonlyArray<ResourceSlotQuantityInput> | null | undefined;
  sharedMemory?: number | null | undefined;
  startupCommand?: string | null | undefined;
};
export type ResourceSlotQuantityInput = {
  quantity: string;
  slotName: string;
};
export type SessionProfileMountInput = {
  mountDestination?: string | null | undefined;
  mountPermission?: VFolderMountPermission | null | undefined;
  subpath?: string | null | undefined;
  vfolderId: string;
};
export type ResourceGroupDefaultSessionOptionsModalSessionMutation$variables = {
  id: string;
  input: UpdateSessionProfileInput;
};
export type ResourceGroupDefaultSessionOptionsModalSessionMutation$data = {
  readonly updateSessionProfile: {
    readonly clusterMode: ClusterMode | null | undefined;
    readonly id: string;
    readonly kernel: {
      readonly batchTimeoutSeconds: number | null | undefined;
      readonly bootstrapScript: string | null | undefined;
      readonly image: {
        readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
      } | null | undefined;
      readonly imageId: string | null | undefined;
      readonly resources: ReadonlyArray<{
        readonly quantity: string;
        readonly slotName: string;
      }>;
      readonly sharedMemory: number | null | undefined;
      readonly startupCommand: string | null | undefined;
    };
  };
};
export type ResourceGroupDefaultSessionOptionsModalSessionMutation = {
  response: ResourceGroupDefaultSessionOptionsModalSessionMutation$data;
  variables: ResourceGroupDefaultSessionOptionsModalSessionMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  },
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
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
  "name": "clusterMode",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "imageId",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "sharedMemory",
  "storageKey": null
},
v6 = {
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
v7 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "startupCommand",
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "bootstrapScript",
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "batchTimeoutSeconds",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ResourceGroupDefaultSessionOptionsModalSessionMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SessionProfile",
        "kind": "LinkedField",
        "name": "updateSessionProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionProfileKernel",
            "kind": "LinkedField",
            "name": "kernel",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
              {
                "alias": null,
                "args": null,
                "concreteType": "Image",
                "kind": "LinkedField",
                "name": "image",
                "plural": false,
                "selections": [
                  {
                    "args": null,
                    "kind": "FragmentSpread",
                    "name": "BAIImageNodeSimpleTagV2Fragment"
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
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ResourceGroupDefaultSessionOptionsModalSessionMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SessionProfile",
        "kind": "LinkedField",
        "name": "updateSessionProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "concreteType": "SessionProfileKernel",
            "kind": "LinkedField",
            "name": "kernel",
            "plural": false,
            "selections": [
              (v4/*: any*/),
              (v5/*: any*/),
              (v6/*: any*/),
              (v7/*: any*/),
              (v8/*: any*/),
              (v9/*: any*/),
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
                    "name": "name",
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
                  (v2/*: any*/)
                ],
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "005880fe557f230a88d074cc6e60ba64",
    "id": null,
    "metadata": {},
    "name": "ResourceGroupDefaultSessionOptionsModalSessionMutation",
    "operationKind": "mutation",
    "text": "mutation ResourceGroupDefaultSessionOptionsModalSessionMutation(\n  $id: UUID!\n  $input: UpdateSessionProfileInput!\n) {\n  updateSessionProfile(id: $id, input: $input) {\n    id\n    clusterMode\n    kernel {\n      imageId\n      sharedMemory\n      resources {\n        slotName\n        quantity\n      }\n      startupCommand\n      bootstrapScript\n      batchTimeoutSeconds\n      image {\n        ...BAIImageNodeSimpleTagV2Fragment\n        id\n      }\n    }\n  }\n}\n\nfragment BAIImageNodeSimpleTagV2Fragment on Image {\n  name\n  tag\n  architecture\n  labels {\n    key\n    value\n  }\n}\n"
  }
};
})();

(node as any).hash = "28749bf52fb117312addd76c6e7fcf85";

export default node;
