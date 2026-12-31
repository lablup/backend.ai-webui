/**
 * @generated SignedSource<<d5b63ee8961775b54f1919008503327c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressMoveModal_frontend$data = {
  readonly fieldId: string;
  readonly ingressGatewayGroupId: string;
  readonly ingressGatewayGroupName: string;
  readonly ingressGatewayGroupNetwork: IngressGatewayGroupNetwork;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly port: number;
  readonly previousAddress: {
    readonly ingressGatewayGroupId: string;
    readonly ingressGatewayGroupName: string;
    readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
    readonly port: number;
    readonly subdomain: string;
  } | null | undefined;
  readonly subdomain: string;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "AppAddressMoveModal_frontend";
};
export type AppAddressMoveModal_frontend$key = {
  readonly " $data"?: AppAddressMoveModal_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressMoveModal_frontend">;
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
  "name": "ingressGatewayGroupName",
  "storageKey": null
},
v4 = {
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
  "name": "AppAddressMoveModal_frontend",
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
    (v4/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "ingressGatewayGroupNetwork",
      "storageKey": null
    },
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
        (v4/*: any*/),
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

(node as any).hash = "a4ff9839ec6fbde429d2063be85287e8";

export default node;
