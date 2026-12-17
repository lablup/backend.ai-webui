/**
 * @generated SignedSource<<ce9e519ec056eca543a8a5131dc3d3f7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type ProjectState = "DELETED" | "PURGING" | "READY" | "%future added value";
export type ProjectType = "GENERAL" | "MODEL_STORE" | "PERSONAL" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryNamespaceModalFragment$data = {
  readonly entityId: string;
  readonly namespace: string;
  readonly projects: {
    readonly items: ReadonlyArray<{
      readonly project: {
        readonly state: ProjectState;
        readonly type: ProjectType;
      } | null | undefined;
      readonly projectId: string;
    }>;
  };
  readonly registry: {
    readonly registryName: string;
  } | null | undefined;
  readonly registryId: string;
  readonly settings: unknown;
  readonly " $fragmentType": "ContainerRegistryNamespaceModalFragment";
};
export type ContainerRegistryNamespaceModalFragment$key = {
  readonly " $data"?: ContainerRegistryNamespaceModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryNamespaceModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ContainerRegistryNamespaceModalFragment",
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
      "name": "registryId",
      "storageKey": null
    },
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
      "kind": "ScalarField",
      "name": "settings",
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
      "concreteType": "ProjectContainerRegistryPage",
      "kind": "LinkedField",
      "name": "projects",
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
              "name": "projectId",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Project",
              "kind": "LinkedField",
              "name": "project",
              "plural": false,
              "selections": [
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
                }
              ],
              "storageKey": null
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": "projects(limit:100)"
    }
  ],
  "type": "ContainerRegistryNamespace",
  "abstractKey": null
};

(node as any).hash = "37642803f499d4b537dcb1d74c8e39c2";

export default node;
