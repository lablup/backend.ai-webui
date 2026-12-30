/**
 * @generated SignedSource<<aa928f860a09b5fb948781761cc82c3b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewayDeleteModalFragment$data = {
  readonly entityId: string;
  readonly gateway: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "IngressGatewayDeleteModalFragment";
};
export type IngressGatewayDeleteModalFragment$key = {
  readonly " $data"?: IngressGatewayDeleteModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayDeleteModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressGatewayDeleteModalFragment",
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
      "concreteType": "KubernetesGateway",
      "kind": "LinkedField",
      "name": "gateway",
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
  "type": "IngressGateway",
  "abstractKey": null
};

(node as any).hash = "93aaea32f66ad41ed39be876356d12fd";

export default node;
