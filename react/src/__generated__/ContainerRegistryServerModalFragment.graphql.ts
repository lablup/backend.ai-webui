/**
 * @generated SignedSource<<cc69fb97f6cab01a71141a1714db78e5>>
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
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "namespace": "ASC"
            }
          ]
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
      "storageKey": "namespaces(limit:1,orderBy:[{\"namespace\":\"ASC\"}])"
    }
  ],
  "type": "ContainerRegistry",
  "abstractKey": null
};

(node as any).hash = "aa5fb16fd7dc99aa5208beab6962eb27";

export default node;
