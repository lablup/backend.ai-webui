/**
 * @generated SignedSource<<32d3e9b06ac7ebd0f9c540b726f2559d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectDesiredState = "PURGED" | "%future added value";
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type BAIProjectTableFragment$data = ReadonlyArray<{
  readonly containerRegistries: {
    readonly items: ReadonlyArray<{
      readonly id: string;
      readonly isDefault: boolean;
      readonly namespace: {
        readonly namespace: string;
        readonly registry: {
          readonly registryName: string;
        } | null | undefined;
      } | null | undefined;
    }>;
  };
  readonly createdAt: string;
  readonly description: string | null | undefined;
  readonly desiredState: ProjectDesiredState | null | undefined;
  readonly domain: {
    readonly name: string;
  } | null | undefined;
  readonly entityId: string;
  readonly id: string;
  readonly integrationName: string | null | undefined;
  readonly name: string;
  readonly resourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly name: string;
    }>;
  };
  readonly resourcePolicy: {
    readonly name: string;
    readonly totalResourceSlots: ReadonlyArray<{
      readonly quantity: string | null | undefined;
      readonly slotName: string;
    }>;
  } | null | undefined;
  readonly state: ProjectState;
  readonly storagePolicy: {
    readonly name: string;
  } | null | undefined;
  readonly type: ProjectType;
  readonly updatedAt: string;
  readonly " $fragmentType": "BAIProjectTableFragment";
}>;
export type BAIProjectTableFragment$key = ReadonlyArray<{
  readonly " $data"?: BAIProjectTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"BAIProjectTableFragment">;
}>;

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
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = [
  (v2/*: any*/)
],
v4 = [
  {
    "kind": "Literal",
    "name": "limit",
    "value": 100
  }
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "BAIProjectTableFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    (v2/*: any*/),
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
      "kind": "ScalarField",
      "name": "integrationName",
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
      "name": "desiredState",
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
      "name": "updatedAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "Domain",
      "kind": "LinkedField",
      "name": "domain",
      "plural": false,
      "selections": (v3/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "ResourcePolicy",
      "kind": "LinkedField",
      "name": "resourcePolicy",
      "plural": false,
      "selections": [
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "concreteType": "ResourceLimit",
          "kind": "LinkedField",
          "name": "totalResourceSlots",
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
              "name": "quantity",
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
      "concreteType": "StoragePolicy",
      "kind": "LinkedField",
      "name": "storagePolicy",
      "plural": false,
      "selections": (v3/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": (v4/*: any*/),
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
          "selections": [
            (v1/*: any*/),
            (v2/*: any*/)
          ],
          "storageKey": null
        }
      ],
      "storageKey": "resourceGroups(limit:100)"
    },
    {
      "alias": null,
      "args": (v4/*: any*/),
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
            (v0/*: any*/),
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

(node as any).hash = "b214bde741d5ccb3f0832bb599ba1de1";

export default node;
