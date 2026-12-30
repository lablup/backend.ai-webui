/**
 * @generated SignedSource<<0fa6673649f1e9e55582d8efe5b97854>>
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

(node as any).hash = "296b614d779ed6f343f367ae9f351c1f";

export default node;
