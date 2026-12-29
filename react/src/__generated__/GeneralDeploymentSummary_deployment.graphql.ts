/**
 * @generated SignedSource<<238b80c49a2366e4e72b67bf9bccfeb4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentPortProtocol = "HTTP" | "PREOPEN" | "RDP" | "TCP" | "VNC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type GeneralDeploymentSummary_deployment$data = {
  readonly currentRevision: {
    readonly environ: unknown;
    readonly healthCheck: {
      readonly path: string;
    } | null | undefined;
    readonly image: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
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
  } | null | undefined;
  readonly targetRevision: {
    readonly environ: unknown;
    readonly healthCheck: {
      readonly path: string;
    } | null | undefined;
    readonly image: {
      readonly id: string;
      readonly " $fragmentSpreads": FragmentRefs<"BAIImageNodeSimpleTagV2Fragment">;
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
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentEndpointCard_deployment">;
  readonly " $fragmentType": "GeneralDeploymentSummary_deployment";
};
export type GeneralDeploymentSummary_deployment$key = {
  readonly " $data"?: GeneralDeploymentSummary_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"GeneralDeploymentSummary_deployment">;
};

const node: ReaderFragment = (function(){
var v0 = [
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
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "GeneralDeploymentSummary_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "currentRevision",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "DeploymentRevision",
      "kind": "LinkedField",
      "name": "targetRevision",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentEndpointCard_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};
})();

(node as any).hash = "68279faa42e8014bcf767cb182590a2a";

export default node;
