/**
 * @generated SignedSource<<e20e77995b8e9bbc197cbe6cbbae857a>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIHuggingFaceRegistrySettingModalFragment$data = {
  readonly credential: {
    readonly entityId: string;
    readonly id: string;
    readonly secretFields: ReadonlyArray<string>;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly " $fragmentType": "BAIHuggingFaceRegistrySettingModalFragment";
};
export type BAIHuggingFaceRegistrySettingModalFragment$key = {
  readonly " $data"?: BAIHuggingFaceRegistrySettingModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIHuggingFaceRegistrySettingModalFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "BAIHuggingFaceRegistrySettingModalFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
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
      "concreteType": "Credential",
      "kind": "LinkedField",
      "name": "credential",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        (v1/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "secretFields",
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "ArtifactRegistry",
  "abstractKey": null
};
})();

(node as any).hash = "968048e4ae8133f703be71b5cc24ac53";

export default node;
