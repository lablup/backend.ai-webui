/**
 * @generated SignedSource<<0081d93c65e548b2e40b63b7a1f577c6>>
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
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_frontend" | "AppAddressOverview_frontend" | "AppAddressReleaseModal_frontend" | "AppAddressSettingModal_frontend">;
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
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressSettingModal_frontend"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AppAddressReleaseModal_frontend"
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "51149db590dc56dfc4700c8e89f1b8c8";

export default node;
