/**
 * @generated SignedSource<<6c1515f7775050de14df2e3e53bdd7f6>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressGroupDeleteModalFragment$data = {
  readonly addresses: {
    readonly totalCount: number;
  };
  readonly entityId: string;
  readonly ingressGateways: {
    readonly totalCount: number;
  };
  readonly isDefault: boolean;
  readonly name: string;
  readonly " $fragmentType": "IngressGroupDeleteModalFragment";
};
export type IngressGroupDeleteModalFragment$key = {
  readonly " $data"?: IngressGroupDeleteModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressGroupDeleteModalFragment">;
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
  "name": "IngressGroupDeleteModalFragment",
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

(node as any).hash = "8c2fa4dd52a271d111c289d8cd5e0c6b";

export default node;
