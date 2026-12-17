/**
 * @generated SignedSource<<ddda2f4e34aec5af21ebe28714b83fe9>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryServerModalFragment$data = {
  readonly entityId: string;
  readonly namespaces: {
    readonly totalCount: number;
  };
  readonly registryName: string;
  readonly settings: unknown;
  readonly sslVerify: boolean;
  readonly type: string;
  readonly url: string;
  readonly " $fragmentType": "ContainerRegistryServerModalFragment";
};
export type ContainerRegistryServerModalFragment$key = {
  readonly " $data"?: ContainerRegistryServerModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryServerModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ContainerRegistryServerModalFragment",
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
      "name": "registryName",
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
      "name": "type",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sslVerify",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "settings",
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 1
        }
      ],
      "concreteType": "ContainerRegistryNamespacePage",
      "kind": "LinkedField",
      "name": "namespaces",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "totalCount",
          "storageKey": null
        }
      ],
      "storageKey": "namespaces(limit:1)"
    }
  ],
  "type": "ContainerRegistry",
  "abstractKey": null
};

(node as any).hash = "40f2cb95025e4151b8bd5ba5a35b7886";

export default node;
