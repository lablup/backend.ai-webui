/**
 * @generated SignedSource<<699b720215e0bf9ffc14c9c4349f7ebf>>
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
export type useDefaultIngressGatewayGroups_group$data = {
  readonly entityId: string;
  readonly httpsPorts: ReadonlyArray<number>;
  readonly id: string;
  readonly name: string;
  readonly network: IngressGatewayGroupNetwork;
  readonly purpose: IngressGatewayGroupPurpose;
  readonly wildcardDomain: string | null | undefined;
  readonly " $fragmentType": "useDefaultIngressGatewayGroups_group";
};
export type useDefaultIngressGatewayGroups_group$key = {
  readonly " $data"?: useDefaultIngressGatewayGroups_group$data;
  readonly " $fragmentSpreads": FragmentRefs<"useDefaultIngressGatewayGroups_group">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "useDefaultIngressGatewayGroups_group",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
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
      "name": "name",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "purpose",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "network",
      "storageKey": null
    },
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
    }
  ],
  "type": "IngressGatewayGroup",
  "abstractKey": null
};

(node as any).hash = "b65874c81c856efacff522babc5ce40b";

export default node;
