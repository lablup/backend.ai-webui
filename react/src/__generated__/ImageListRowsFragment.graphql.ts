/**
 * @generated SignedSource<<4e5d0f9fb768d04b2204791719557a30>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ImageState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ImageType = "COMPUTE" | "SERVICE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ImageListRowsFragment$data = ReadonlyArray<{
  readonly accelerators: ReadonlyArray<string>;
  readonly aliases: {
    readonly items: ReadonlyArray<{
      readonly alias: string;
    }>;
  };
  readonly architecture: string;
  readonly configDigest: string;
  readonly entityId: string;
  readonly id: string;
  readonly image: string;
  readonly installedAgents: {
    readonly totalCount: number;
  };
  readonly isLocal: boolean;
  readonly labelOverrides: ReadonlyArray<{
    readonly key: string;
    readonly value: string | null | undefined;
  }>;
  readonly labels: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly name: string;
  readonly project: string | null | undefined;
  readonly registryHost: string;
  readonly resourceLimits: ReadonlyArray<{
    readonly max: string | null | undefined;
    readonly min: string | null | undefined;
    readonly slotName: string;
  }>;
  readonly sizeBytes: number;
  readonly state: ImageState;
  readonly tag: string | null | undefined;
  readonly type: ImageType;
  readonly " $fragmentSpreads": FragmentRefs<"AliasedImageTagTokensFragment" | "ManageAppsModal_image" | "ManageImageResourceLimitModal_image">;
  readonly " $fragmentType": "ImageListRowsFragment";
}>;
export type ImageListRowsFragment$key = ReadonlyArray<{
  readonly " $data"?: ImageListRowsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ImageListRowsFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "key",
    "storageKey": null
  },
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "value",
    "storageKey": null
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "ImageListRowsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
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
      "name": "registryHost",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "project",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "image",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tag",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "architecture",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "configDigest",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sizeBytes",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isLocal",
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
      "name": "state",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "accelerators",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageLabel",
      "kind": "LinkedField",
      "name": "labels",
      "plural": true,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageLabelOverride",
      "kind": "LinkedField",
      "name": "labelOverrides",
      "plural": true,
      "selections": (v0/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ImageResourceLimit",
      "kind": "LinkedField",
      "name": "resourceLimits",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "slotName",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "min",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "max",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": [
        {
          "kind": "Literal",
          "name": "limit",
          "value": 10
        }
      ],
      "concreteType": "ImageAliasPage",
      "kind": "LinkedField",
      "name": "aliases",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ImageAlias",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "alias",
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "aliases(limit:10)"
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
      "concreteType": "AgentPage",
      "kind": "LinkedField",
      "name": "installedAgents",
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
      "storageKey": "installedAgents(limit:1)"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "AliasedImageTagTokensFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ManageImageResourceLimitModal_image"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ManageAppsModal_image"
    }
  ],
  "type": "Image",
  "abstractKey": null
};
})();

(node as any).hash = "be9cd52267d004faf13b4e4e21d4b79e";

export default node;
