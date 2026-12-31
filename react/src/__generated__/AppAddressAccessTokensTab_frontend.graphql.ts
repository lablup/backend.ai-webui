/**
 * @generated SignedSource<<2dc88939073279268b60db297ba906c2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressAccessTokensTab_frontend$data = {
  readonly appName: string | null | undefined;
  readonly entityId: string;
  readonly entityType: string;
  readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  readonly ingressId: string;
  readonly previousAddress: {
    readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
  } | null | undefined;
  readonly targetPort: number | null | undefined;
  readonly " $fragmentType": "AppAddressAccessTokensTab_frontend";
};
export type AppAddressAccessTokensTab_frontend$key = {
  readonly " $data"?: AppAddressAccessTokensTab_frontend$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressAccessTokensTab_frontend">;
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
  "name": "AppAddressAccessTokensTab_frontend",
  "selections": [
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

(node as any).hash = "185c1aa1fa883dfce7112a385c94fd2d";

export default node;
