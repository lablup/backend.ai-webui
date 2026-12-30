/**
 * @generated SignedSource<<6f3a4dd9f321529d7def58773ba4719d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type DeploymentAddressesTab_deployment$data = {
  readonly project: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "DeploymentAddressesTab_deployment";
};
export type DeploymentAddressesTab_deployment$key = {
  readonly " $data"?: DeploymentAddressesTab_deployment$data;
  readonly " $fragmentSpreads": FragmentRefs<"DeploymentAddressesTab_deployment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "DeploymentAddressesTab_deployment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Project",
      "kind": "LinkedField",
      "name": "project",
      "plural": false,
      "selections": [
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
  "type": "Deployment",
  "abstractKey": null
};

(node as any).hash = "c4c75c132ceedb199c09766e0c86adb3";

export default node;
