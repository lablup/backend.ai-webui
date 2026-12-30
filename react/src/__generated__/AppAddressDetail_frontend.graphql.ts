/**
 * @generated SignedSource<<1ea9f6952381c9ef88fb17ecd532daf4>>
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
  readonly entityId: string;
  readonly entityType: string;
  readonly ingressGatewayGroupId: string;
  readonly state: IngressFrontendState;
  readonly subdomain: string;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_frontend" | "AppAddressOverview_frontend">;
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
      "name": "entityId",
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
      "name": "AppAddressIngressGatewayTab_frontend"
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "03974728c7127db9889a93a3e3bc6552";

export default node;
