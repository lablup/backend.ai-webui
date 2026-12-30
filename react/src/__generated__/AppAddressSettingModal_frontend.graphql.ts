/**
 * @generated SignedSource<<4c7df7f647e9574f651a9424fd76eb01>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressSettingModal_frontend$data = {
  readonly fieldId: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly port: number;
  readonly subdomain: string;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "AppAddressSettingModal_frontend";
};
export type AppAddressSettingModal_frontend$key = {
  readonly " $data"?: AppAddressSettingModal_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressSettingModal_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressSettingModal_frontend",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "fieldId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "subdomain",
      "storageKey": null
    },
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
      "name": "url",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupPurpose",
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "33239c08fe20f971d1ae2ddee50e8d3d";

export default node;
