/**
 * @generated SignedSource<<68cb007b7c6e649bf6caeb9ddaa5c4ef>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentRevisionCard_deployment$data = {
  readonly entityId: string;
  readonly id: string;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentCurrentRevisionTab_deployment" | "DeploymentRevisionHistoryTab_deployment">;
  readonly " $fragmentType": "DeploymentRevisionCard_deployment";
};
export type DeploymentRevisionCard_deployment$key = {
  readonly " $data"?: DeploymentRevisionCard_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentRevisionCard_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentRevisionCard_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentCurrentRevisionTab_deployment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "DeploymentRevisionHistoryTab_deployment"
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "62aa29d3597c74b7ec8e8e1cc91a5eef";

export default node;
