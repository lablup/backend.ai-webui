/**
 * @generated SignedSource<<5dc7302caafb7e1220d576643db231c3>>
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
      "concreteType": "IngressGateway",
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
  "type": "Ingress",
  "abstractKey": null
};

(node as any).hash = "e71cd80e82e8d2f0feea5f2e98be9a81";

export default node;
