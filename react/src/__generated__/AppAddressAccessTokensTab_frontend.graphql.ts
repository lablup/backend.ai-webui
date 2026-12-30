/**
 * @generated SignedSource<<e19fd3617201669062375c7899b07e76>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressAccessTokensTab_frontend$data = {
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly ingressId: string;
  readonly " $fragmentType": "AppAddressAccessTokensTab_frontend";
};
export type AppAddressAccessTokensTab_frontend$key = {
  readonly " $data"?: AppAddressAccessTokensTab_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressAccessTokensTab_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressAccessTokensTab_frontend",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressId",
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

(node as any).hash = "adf935c539273c57b8c7c7ab9c447ff0";

export default node;
