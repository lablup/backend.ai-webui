/**
 * @generated SignedSource<<3d79d6c394c686c616f172ff5f21bc3c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type BAIProjectSettingModalFragment$data = {
  readonly containerRegistries: {
    readonly items: ReadonlyArray<{
      readonly isDefault: boolean;
      readonly namespace: {
        readonly namespace: string;
        readonly registry: {
          readonly registryName: string;
        } | null | undefined;
      } | null | undefined;
      readonly namespaceId: string;
    }>;
  };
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
],
v2 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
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
      "args": (v2/*: any*/),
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
    },
    {
      "alias": null,
      "args": (v2/*: any*/),
      "concreteType": "ProjectContainerRegistryPage",
      "kind": "LinkedField",
      "name": "containerRegistries",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "ProjectContainerRegistry",
          "kind": "LinkedField",
          "name": "items",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "namespaceId",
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
              "alias": null,
              "args": null,
              "concreteType": "ContainerRegistryNamespace",
              "kind": "LinkedField",
              "name": "namespace",
              "plural": false,
              "selections": [
                {
                  "alias": null,
                  "args": null,
                  "kind": "ScalarField",
                  "name": "namespace",
                  "storageKey": null
                },
                {
                  "alias": null,
                  "args": null,
                  "concreteType": "ContainerRegistry",
                  "kind": "LinkedField",
                  "name": "registry",
                  "plural": false,
                  "selections": [
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "registryName",
                      "storageKey": null
                    }
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "containerRegistries(limit:100)"
    }
  ],
  "type": "Project",
  "abstractKey": null
};
})();

(node as any).hash = "b2a92c73c6d20a7e8fa3ab4ea8be150d";

export default node;
