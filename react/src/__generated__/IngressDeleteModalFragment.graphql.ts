/**
 * @generated SignedSource<<40f363f2de0653ead98fcb4170e21394>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type IngressDeleteModalFragment$data = {
  readonly entityId: string;
  readonly gateway: {
    readonly name: string;
  } | null | undefined;
  readonly " $fragmentType": "IngressDeleteModalFragment";
};
export type IngressDeleteModalFragment$key = {
  readonly " $data"?: IngressDeleteModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"IngressDeleteModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "IngressDeleteModalFragment",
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
      "concreteType": "KubernetesGateway",
      "kind": "LinkedField",
      "name": "gateway",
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
  "type": "IngressGateway",
  "abstractKey": null
};

(node as any).hash = "2dc288ddd78f61710cff1fdb51d0b9d9";

export default node;
