/**
 * @generated SignedSource<<136f3f25745ef4df2805e32673794622>>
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
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressActions_frontend" | "AppAddressIngressGatewayTab_frontend" | "AppAddressOverview_frontend">;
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

(node as any).hash = "df0e37e1b14f69897b8be2f7700aae00";

export default node;
