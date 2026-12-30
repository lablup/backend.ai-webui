/**
 * @generated SignedSource<<c8fe6cbb44a9ea98251cca71028c98e4>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGatewayGroupDeleteModalFragment$data = {
  readonly addresses: {
    readonly totalCount: number;
  };
  readonly entityId: string;
  readonly ingressGateways: {
    readonly totalCount: number;
  };
  readonly isDefault: boolean;
  readonly name: string;
  readonly " $fragmentType": "IngressGatewayGroupDeleteModalFragment";
};
export type IngressGatewayGroupDeleteModalFragment$key = {
  readonly " $data"?: IngressGatewayGroupDeleteModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGatewayGroupDeleteModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "totalCount",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressGatewayGroupDeleteModalFragment",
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
      "name": "isDefault",
      "storageKey": null
    },
    {
      "alias": "addresses",
      "args": null,
      "concreteType": "IngressFrontendPage",
      "kind": "LinkedField",
      "name": "ingressFrontends",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "IngressGatewayPage",
      "kind": "LinkedField",
      "name": "ingressGateways",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    }
  ],
  "type": "IngressGatewayGroup",
  "abstractKey": null
};
})();

(node as any).hash = "1a05f92c0baed97e80701bda8304b347";

export default node;
