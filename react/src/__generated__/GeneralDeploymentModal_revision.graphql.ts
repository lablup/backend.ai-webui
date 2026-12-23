/**
 * @generated SignedSource<<7574bc6f94879c2c5b85dfc60e7ff61c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ClusterMode = "MULTI_NODE" | "SINGLE_NODE" | "%future added value";
export type DeploymentPortProtocol = "HTTP" | "PREOPEN" | "RDP" | "TCP" | "VNC" | "%future added value";
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentModal_revision$data = {
  readonly bootstrapScript: string | null | undefined;
  readonly callbackUrl: string | null | undefined;
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly environ: unknown;
  readonly healthCheck: {
    readonly expectedStatusCode: number;
    readonly initialDelay: number;
    readonly interval: number;
    readonly maxRetries: number;
    readonly maxWaitTime: number;
    readonly path: string;
    readonly port: number;
  } | null | undefined;
  readonly image: {
    readonly architecture: string;
    readonly image: string;
    readonly labels: ReadonlyArray<{
      readonly key: string;
      readonly value: string;
    }>;
    readonly registryHost: string;
    readonly tag: string | null | undefined;
  } | null | undefined;
  readonly imageId: string | null | undefined;
  readonly metricsEndpoint: {
    readonly path: string;
    readonly port: number;
  } | null | undefined;
  readonly modelDefinition: unknown | null | undefined;
  readonly modelMountConfig: {
    readonly vfolderId: string | null | undefined;
  } | null | undefined;
  readonly mounts: ReadonlyArray<{
    readonly mountDestination: string | null | undefined;
    readonly mountPermission: VFolderMountPermission;
    readonly subpath: string | null | undefined;
    readonly vfolderId: string | null | undefined;
  }>;
  readonly ports: ReadonlyArray<{
    readonly port: number;
    readonly protocol: DeploymentPortProtocol;
  }>;
  readonly resourceOpts: unknown;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly runtimeVariantId: string | null | undefined;
  readonly startupCommand: string | null | undefined;
  readonly terminationGracePeriod: number;
  readonly " $fragmentType": "GeneralDeploymentModal_revision";
};
export type GeneralDeploymentModal_revision$key = {
  readonly " $data"?: GeneralDeploymentModal_revision$data;
  readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentModal_revision">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "path",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "GeneralDeploymentModal_revision",
  "selections": [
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
      "concreteType": "DeploymentRevisionPort",
      "kind": "LinkedField",
      "name": "ports",
      "plural": true,
      "selections": [
        (v0/*: any*/),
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
        (v0/*: any*/),
        (v1/*: any*/),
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
        (v0/*: any*/),
        (v1/*: any*/)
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
        (v2/*: any*/),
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
      "name": "modelDefinition",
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
        (v2/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "DeploymentRevision",
  "abstractKey": null
};
})();

(node as any).hash = "e3d68cb8877080f7e7b8e037b6aa394a";

export default node;
