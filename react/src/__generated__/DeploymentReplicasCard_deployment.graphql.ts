/**
 * @generated SignedSource<<aff737064562187b893dbbfc3e2209ce>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type DeploymentManager = "MODEL_DEPLOYMENT" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type DeploymentReplicasCard_deployment$data = {
  readonly entityId: string;
  readonly managedBy: DeploymentManager | null | undefined;
  readonly " $fragmentType": "DeploymentReplicasCard_deployment";
};
export type DeploymentReplicasCard_deployment$key = {
  readonly " $data"?: DeploymentReplicasCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentReplicasCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentReplicasCard_deployment",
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
      "name": "managedBy",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "836d60ad04cfa621b70dc88c8c10bb56";

export default node;
