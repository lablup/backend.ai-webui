/**
 * @generated SignedSource<<b3a096fcfdf695f9d5ec606b3e3584ac>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressActions_frontend$data = {
  readonly entityId: string;
  readonly ingressGatewayGroupId: string;
  readonly ingressId: string;
  readonly state: IngressFrontendState;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressReleaseModal_frontend" | "AppAddressSettingModal_frontend">;
  readonly " $fragmentType": "AppAddressActions_frontend";
};
export type AppAddressActions_frontend$key = {
  readonly " $data"?: AppAddressActions_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressActions_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressActions_frontend",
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
      "kind": "ScalarField",
      "name": "ingressId",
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
      "name": "state",
      "storageKey": null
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

(node as any).hash = "070bb87ef459de3dc36c8f253ad06683";

export default node;
