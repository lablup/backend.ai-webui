/**
 * @generated SignedSource<<2b88b4d9fdb53737fbac4b6409d2cf8b>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type StorageVolumeState = "DELETED" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type StorageHostResourcePanelFragment$data = {
  readonly state: StorageVolumeState;
  readonly storageBackend: {
    readonly name: string;
    readonly storageBackendType: {
      readonly capabilities: ReadonlyArray<string>;
      readonly name: string;
    } | null | undefined;
  } | null | undefined;
  readonly storageGroup: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "StorageHostResourcePanelFragment";
};
export type StorageHostResourcePanelFragment$key = {
  readonly " $data"?: StorageHostResourcePanelFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"StorageHostResourcePanelFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "StorageHostResourcePanelFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "StorageBackend",
      "kind": "LinkedField",
      "name": "storageBackend",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "StorageBackendType",
          "kind": "LinkedField",
          "name": "storageBackendType",
          "plural": false,
          "selections": [
            (v0/*: any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "capabilities",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "StorageGroup",
      "kind": "LinkedField",
      "name": "storageGroup",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "StorageVolume",
  "abstractKey": null
};
})();

(node as any).hash = "c9f1e4382fb7a5dd3b328db9a51811b8";

export default node;
