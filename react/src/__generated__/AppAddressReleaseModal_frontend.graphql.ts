/**
 * @generated SignedSource<<b1c04b77a57cf75f80e2fd299987cf5a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressReleaseModal_frontend$data = {
  readonly fieldId: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly subdomain: string;
  readonly " $fragmentType": "AppAddressReleaseModal_frontend";
};
export type AppAddressReleaseModal_frontend$key = {
  readonly " $data"?: AppAddressReleaseModal_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressReleaseModal_frontend">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressReleaseModal_frontend",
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
      "name": "ingressGatewayGroupPurpose",
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};

(node as any).hash = "b47e60d3af99ecbe4741c7989b5da7db";

export default node;
