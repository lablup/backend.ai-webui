/**
 * @generated SignedSource<<6279bb4fa0ed850a980cb4fad9eefc8b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type PermissionBit = "CREATE" | "HARD_DELETE" | "READ" | "SOFT_DELETE" | "UPDATE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type AppAddressSharedTable_shares$data = ReadonlyArray<{
  readonly entityId: string;
  readonly permissions: ReadonlyArray<PermissionBit>;
  readonly sharer: {
    readonly email: string;
  } | null | undefined;
  readonly targetEntity: {
    readonly __typename: "Ingress";
    readonly frontends: ReadonlyArray<{
      readonly fieldId: string;
      readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
      readonly previousAddress: {
        readonly ingressGatewayGroupPurpose: IngressGatewayGroupPurpose;
      } | null | undefined;
      readonly state: IngressFrontendState;
      readonly url: string | null | undefined;
    }>;
  } | {
    // This will never be '%other', but we need some
    // value in case none of the concrete values match.
    readonly __typename: "%other";
  } | null | undefined;
  readonly targetName: string | null | undefined;
  readonly " $fragmentType": "AppAddressSharedTable_shares";
}>;
export type AppAddressSharedTable_shares$key = ReadonlyArray<{
  readonly " $data"?: AppAddressSharedTable_shares$data;
  readonly " $fragmentSpreads": FragmentRefs<"AppAddressSharedTable_shares">;
}>;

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
  "metadata": {
    "plural": true
  },
  "name": "AppAddressSharedTable_shares",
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
      "name": "targetName",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "permissions",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "sharer",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "email",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "targetEntity",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "__typename",
          "storageKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "concreteType": "IngressFrontend",
              "kind": "LinkedField",
              "name": "frontends",
              "plural": true,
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
              "storageKey": null
            }
          ],
          "type": "Ingress",
          "abstractKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "EntityShare",
  "abstractKey": null
};
})();

(node as any).hash = "ffaeabec2c1b04c984140308455ea3b4";

export default node;
