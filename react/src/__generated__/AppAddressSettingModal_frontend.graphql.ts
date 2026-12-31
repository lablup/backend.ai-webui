/**
 * @generated SignedSource<<b3682ec6728d135121c0b723452a91bd>>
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
  readonly previousAddress: {
    readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  } | null | undefined;
  readonly subdomain: string;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "AppAddressSettingModal_frontend";
};
export type AppAddressSettingModal_frontend$key = {
  readonly " $data"?: AppAddressSettingModal_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressSettingModal_frontend">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
};
return {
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
    (v0/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontendPreviousAddress",
      "kind": "LinkedField",
      "name": "previousAddress",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};
})();

(node as any).hash = "d8207f05d38e3f3df5d6f4d67dcb9c88";

export default node;
