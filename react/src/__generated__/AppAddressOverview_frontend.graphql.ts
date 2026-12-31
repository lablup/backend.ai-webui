/**
 * @generated SignedSource<<890fe5e970e625855baa0d375c8b1d3f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressOverview_frontend$data = {
  readonly appName: string | null | undefined;
  readonly entityId: string;
  readonly entityType: string;
  readonly failureReason: string | null | undefined;
  readonly ingressGatewayGroupName: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly port: number;
  readonly previousAddress: {
    readonly ingressGatewayGroupName: string;
    readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
    readonly port: number;
  } | null | undefined;
  readonly state: IngressFrontendState;
  readonly targetPort: number | null | undefined;
  readonly url: string | null | undefined;
  readonly " $fragmentType": "AppAddressOverview_frontend";
};
export type AppAddressOverview_frontend$key = {
  readonly " $data"?: AppAddressOverview_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressOverview_frontend">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupName",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "ingressGatewayGroupPurpose",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "port",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressOverview_frontend",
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
      "name": "appName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "targetPort",
      "storageKey": null
    },
    (v0/*: any*/),
    (v1/*: any*/),
    (v2/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "url",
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
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "failureReason",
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
        (v0/*: any*/),
        (v1/*: any*/),
        (v2/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "IngressFrontend",
  "abstractKey": null
};
})();

(node as any).hash = "38a6c5fb868e9d4c26f29a3464454f7d";

export default node;
