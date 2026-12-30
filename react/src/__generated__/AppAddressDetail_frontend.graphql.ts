/**
 * @generated SignedSource<<cb2c827b3e87d9db83b3465c6fc1e286>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressDetail_frontend$data = {
  readonly entityType: string;
  readonly state: IngressFrontendState;
  readonly subdomain: string;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressAccessTokensTab_frontend" | "AppAddressActions_frontend" | "AppAddressIngressGatewayTab_frontend" | "AppAddressOverview_frontend">;
  readonly " $fragmentType": "AppAddressDetail_frontend";
};
export type AppAddressDetail_frontend$key = {
  readonly " $data"?: AppAddressDetail_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressDetail_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressDetail_frontend",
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
      "name": "subdomain",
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
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressOverview_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressAccessTokensTab_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressIngressGatewayTab_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressActions_frontend"
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "2d3ee15e96e7b781143264004bb4f258";

export default node;
