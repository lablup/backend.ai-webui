/**
 * @generated SignedSource<<4b459a02df29102e1a0066e0b6eb41f0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressIngressGatewayTab_frontend$data = {
  readonly entityType: string;
  readonly ingressGatewayGroupName: string;
  readonly ingressGatewayGroupNetwork: IngressGatewayGroupNetwork;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly " $fragmentType": "AppAddressIngressGatewayTab_frontend";
};
export type AppAddressIngressGatewayTab_frontend$key = {
  readonly " $data"?: AppAddressIngressGatewayTab_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressIngressGatewayTab_frontend",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityType",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupPurpose",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupNetwork",
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "f55502b9c98bac1476c7e54f73cf5f64";

export default node;
