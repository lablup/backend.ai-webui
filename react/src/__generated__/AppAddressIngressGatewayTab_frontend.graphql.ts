/**
 * @generated SignedSource<<8d7dc8d4a46654173108810b86213c80>>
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
  readonly ingressGatewayGroupId: string;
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
      "name": "ingressGatewayGroupId",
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

(node as any).hash = "1c7746cf5f4445e6e87fbf7906192c93";

export default node;
