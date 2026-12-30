/**
 * @generated SignedSource<<3d752687c1e18cdecb3ef65105fff839>>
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
  readonly ingresses: {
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
      "concreteType": "IngressPage",
      "kind": "LinkedField",
      "name": "ingresses",
      "plural": false,
      "selections": (v0/*: any*/),
      "storageKey": null
    }
  ],
  "type": "IngressGroup",
  "abstractKey": null
};
})();

(node as any).hash = "63b7e2ad80fee692d686dbf002274d74";

export default node;
