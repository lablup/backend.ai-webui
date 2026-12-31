/**
 * @generated SignedSource<<aaee91d24a4514521753c99c1423fd1d>>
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
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressMoveModal_frontend" | "AppAddressReleaseModal_frontend" | "AppAddressSettingModal_frontend">;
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
      "name": "AppAddressMoveModal_frontend"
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

(node as any).hash = "a42229800fcb1158577e1252f3412622";

export default node;
