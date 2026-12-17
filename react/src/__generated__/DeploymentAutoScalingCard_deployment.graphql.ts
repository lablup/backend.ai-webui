/**
 * @generated SignedSource<<026a9d19f84dfd0edc16050146cb05f9>>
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
export type DeploymentAutoScalingCard_deployment$data = {
  readonly creator: {
    readonly email: string;
  } | null | undefined;
  readonly desiredState: DeploymentDesiredState;
  readonly entityId: string;
  readonly state: DeploymentState;
  readonly " $fragmentType": "DeploymentAutoScalingCard_deployment";
};
export type DeploymentAutoScalingCard_deployment$key = {
  readonly " $data"?: DeploymentAutoScalingCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentAutoScalingCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentAutoScalingCard_deployment",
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
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "creator",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "503f21931f9a953ce6a0f165be4114a7";

export default node;
