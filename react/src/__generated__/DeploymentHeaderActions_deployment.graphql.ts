/**
 * @generated SignedSource<<8802168df8f332ee1f9d532a6ff6d7a6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentStatus = "DEPLOYING" | "PENDING" | "READY" | "SCALING" | "STOPPED" | "STOPPING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeploymentHeaderActions_deployment$data = {
  readonly entityId: string;
  readonly metadata: {
    readonly name: string;
    readonly status: DeploymentStatus;
  };
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentSettingModal_deployment">;
  readonly " $fragmentType": "DeploymentHeaderActions_deployment";
};
export type DeploymentHeaderActions_deployment$key = {
  readonly " $data"?: DeploymentHeaderActions_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentHeaderActions_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentHeaderActions_deployment",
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
      "concreteType": "ModelDeploymentMetadata",
      "kind": "LinkedField",
      "name": "metadata",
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
          "name": "status",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentSettingModal_deployment"
    }
  ],
  "type": "ModelDeployment",
  "abstractKey": null
};

(node as any).hash = "969d3e77e10ae5dc279df3effe898889";

export default node;
