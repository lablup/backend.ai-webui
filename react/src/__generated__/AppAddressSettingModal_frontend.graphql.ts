/**
 * @generated SignedSource<<d43f20b3f2da36144772f8d363390984>>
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
  readonly ingressGatewayGroupId: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly port: number;
  readonly previousAddress: {
    readonly ingressGatewayGroupId: string;
    readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
    readonly port: number;
    readonly subdomain: string;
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
  "name": "subdomain",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupId",
  "storageKey": null
},
v3 = {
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
    (v0/*: any*/),
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "url",
      "storageKey": null
    },
    (v2/*: any*/),
    (v3/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressFrontendPreviousAddress",
      "kind": "LinkedField",
      "name": "previousAddress",
      "plural": false,
      "selections": [
        (v2/*: any*/),
        (v3/*: any*/),
        (v0/*: any*/),
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};
})();

(node as any).hash = "9a3d54928afd1c36b0a7a9d21ba33f1f";

export default node;
