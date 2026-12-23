/**
 * @generated SignedSource<<cf79ad64e9e5a957d2ade4e462ee87bc>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentPortProtocol = "HTTP" | "PREOPEN" | "RDP" | "TCP" | "VNC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentSummary_revision$data = {
  readonly environ: unknown;
  readonly healthCheck: {
    readonly path: string;
  } | null | undefined;
  readonly image: {
    readonly id: string;
    readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
  } | null | undefined;
  readonly modelDefinition: unknown | null | undefined;
  readonly modelMountConfig: {
    readonly mountDestination: string;
    readonly vfolder: {
      readonly entityId: string;
      readonly name: string;
    } | null | undefined;
    readonly vfolderId: string | null | undefined;
  } | null | undefined;
  readonly mounts: ReadonlyArray<{
    readonly mountDestination: string | null | undefined;
    readonly vfolderId: string | null | undefined;
  }>;
  readonly ports: ReadonlyArray<{
    readonly port: number;
    readonly protocol: DeploymentPortProtocol;
  }>;
  readonly startupCommand: string | null | undefined;
  readonly " $fragmentType": "GeneralDeploymentSummary_revision";
};
export type GeneralDeploymentSummary_revision$key = {
  readonly " $data"?: GeneralDeploymentSummary_revision$data;
  readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentSummary_revision">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "vfolderId",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "mountDestination",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "GeneralDeploymentSummary_revision",
  "selections": [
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
          "name": "id",
          "storageKey": null
        },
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
      "kind": "ScalarField",
      "name": "startupCommand",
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
        (v0/*: any*/),
        (v1/*: any*/)
      ],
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
        (v0/*: any*/),
        (v1/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "VFolder",
          "kind": "LinkedField",
          "name": "vfolder",
          "plural": false,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "entityId",
              "storageKey": null
            },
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
        },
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
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "path",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "DeploymentRevision",
  "abstractKey": null
};
})();

(node as any).hash = "2a2ebdaf85bf4e58925ae141e64db9b8";

export default node;
