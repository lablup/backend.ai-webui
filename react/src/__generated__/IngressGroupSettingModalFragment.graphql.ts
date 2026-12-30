/**
 * @generated SignedSource<<8df88b5ff665468f0fff8cd063683888>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type IngressGroupSettingModalFragment$data = {
  readonly allowedClientIps: ReadonlyArray<string>;
  readonly domainFrontends: {
    readonly totalCount: number;
  };
  readonly entityId: string;
  readonly httpsPorts: ReadonlyArray<number>;
  readonly isDefault: boolean;
  readonly name: string;
  readonly network: IngressGroupNetwork;
  readonly purpose: IngressGroupPurpose;
  readonly tcpPorts: ReadonlyArray<number>;
  readonly wildcardDomain: string | null | undefined;
  readonly " $fragmentType": "IngressGroupSettingModalFragment";
};
export type IngressGroupSettingModalFragment$key = {
  readonly " $data"?: IngressGroupSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGroupSettingModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressGroupSettingModalFragment",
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
  "type": "IngressGroup",
  "abstractKey": null
};

(node as any).hash = "ca9b9e62f9a48358edfb8bb821fc96cf";

export default node;
