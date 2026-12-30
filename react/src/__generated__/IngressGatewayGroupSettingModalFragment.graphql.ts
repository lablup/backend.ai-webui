/**
 * @generated SignedSource<<9a18623f75b983bed1afbabeb329e615>>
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
export type IngressGatewayGroupSettingModalFragment$data = {
  readonly allowedClientIps: ReadonlyArray<string>;
  readonly domainFrontends: {
    readonly totalCount: number;
  };
  readonly entityId: string;
  readonly httpsPorts: ReadonlyArray<number>;
  readonly isDefault: boolean;
  readonly name: string;
  readonly network: IngressGatewayGroupNetwork;
  readonly purpose: IngressGatewayGroupPurpose;
  readonly tcpPorts: ReadonlyArray<number>;
  readonly wildcardDomain: string | null | undefined;
  readonly " $fragmentType": "IngressGatewayGroupSettingModalFragment";
};
export type IngressGatewayGroupSettingModalFragment$key = {
  readonly " $data"?: IngressGatewayGroupSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayGroupSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressGatewayGroupSettingModalFragment",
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
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isDefault",
      "storageKey": null
    },
    {
      "alias": "domainFrontends",
      "args": [
        {
          "kind": "Literal",
          "name": "filter",
          "value": {
            "state": {
              "notEquals": "RELEASING"
            }
          }
        }
      ],
      "concreteType": "IngressFrontendPage",
      "kind": "LinkedField",
      "name": "ingressFrontends",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": "ingressFrontends(filter:{\"state\":{\"notEquals\":\"RELEASING\"}})"
    }
  ],
  "type": "IngressGatewayGroup",
  "abstractKey": null
};

(node as any).hash = "fd3f8e4c59d316ae891d8ae92ef285f6";

export default node;
