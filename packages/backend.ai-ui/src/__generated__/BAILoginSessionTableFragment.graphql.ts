/**
 * @generated SignedSource<<e5b35f0821d7d5705b7e264444f77680>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAILoginSessionTableFragment$data = ReadonlyArray<{
  readonly createdAt: string;
  readonly fieldId: string;
  readonly id: string;
  readonly lastAccessedAt: string | null | undefined;
  readonly loginClientType: {
    readonly name: string;
  } | null | undefined;
  readonly user: {
    readonly email: string;
    readonly id: string;
  } | null | undefined;
  readonly " $fragmentType": "BAILoginSessionTableFragment";
}>;
export type BAILoginSessionTableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAILoginSessionTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAILoginSessionTableFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAILoginSessionTableFragment",
  "selections": [
    (v0/*: any*/),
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
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "lastAccessedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "user",
      "plural": false,
      "selections": [
        (v0/*: any*/),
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
      "concreteType": "LoginClientType",
      "kind": "LinkedField",
      "name": "loginClientType",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "LoginSession",
  "abstractKey": null
};
})();

(node as any).hash = "e54ee57bc799f13025901691406c85b8";

export default node;
