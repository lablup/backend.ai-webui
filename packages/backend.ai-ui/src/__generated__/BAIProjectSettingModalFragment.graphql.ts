/**
 * @generated SignedSource<<4b9bc39d55d0a4c601f6d6b39be833ba>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIProjectSettingModalFragment$data = {
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly resourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
    }>;
  };
  readonly resourcePolicy: {
    readonly entityId: string;
  } | null | undefined;
  readonly storagePolicy: {
    readonly entityId: string;
  } | null | undefined;
  readonly " $fragmentType": "BAIProjectSettingModalFragment";
};
export type BAIProjectSettingModalFragment$key = {
  readonly " $data"?: BAIProjectSettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIProjectSettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v1 = [
  (v0/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIProjectSettingModalFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    (v0/*: any*/),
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
      "name": "description",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourcePolicy",
      "kind": "LinkedField",
      "name": "resourcePolicy",
      "plural": false,
      "selections": (v1/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "StoragePolicy",
      "kind": "LinkedField",
      "name": "storagePolicy",
      "plural": false,
      "selections": (v1/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 100
        }
      ],
      "concreteType": "ResourceGroupPage",
      "kind": "LinkedField",
      "name": "resourceGroups",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceGroup",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": (v1/*: any*/),
          "storageKey": null
        }
      ],
      "storageKey": "resourceGroups(limit:100)"
    }
  ],
  "type": "Project",
  "abstractKey": null
};
})();

(node as any).hash = "ce6345765ca554ebe652ff5be1a7f035";

export default node;
