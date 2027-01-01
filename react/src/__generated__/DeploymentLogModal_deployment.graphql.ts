/**
 * @generated SignedSource<<77d62f6a3251eca80139f24aebd692e1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentLogModal_deployment$data = {
  readonly entityId: string;
  readonly name: string;
  readonly terminatedAt: string | null | undefined;
  readonly " $fragmentType": "DeploymentLogModal_deployment";
};
export type DeploymentLogModal_deployment$key = {
  readonly " $data"?: DeploymentLogModal_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentLogModal_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentLogModal_deployment",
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "terminatedAt",
      "storageKey": null
    }
  ],
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "fb70946faf799a56a5a4c0cd91eee6e9";

export default node;
