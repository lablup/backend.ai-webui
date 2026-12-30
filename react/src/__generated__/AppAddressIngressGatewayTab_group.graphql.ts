/**
 * @generated SignedSource<<15644679e6d200b742b97c569c615d2d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type AppAddressIngressGatewayTab_group$data = {
  readonly allowedClientIps: ReadonlyArray<string>;
  readonly httpsPorts: ReadonlyArray<number>;
  readonly tcpPorts: ReadonlyArray<number>;
  readonly wildcardDomain: string | null | undefined;
  readonly " $fragmentType": "AppAddressIngressGatewayTab_group";
};
export type AppAddressIngressGatewayTab_group$key = {
  readonly " $data"?: AppAddressIngressGatewayTab_group$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressIngressGatewayTab_group">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "AppAddressIngressGatewayTab_group",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "wildcardDomain",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "httpsPorts",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tcpPorts",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "allowedClientIps",
      "storageKey": null
    }
  ],
  "type": "IngressGatewayGroup",
  "abstractKey": null
};

(node as any).hash = "3c1f2d9dd265d81bafe773d0500db8c9";

export default node;
