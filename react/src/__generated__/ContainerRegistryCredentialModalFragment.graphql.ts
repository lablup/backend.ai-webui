/**
 * @generated SignedSource<<4c5f3bf76d391b9bd31718ad173f1566>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ContainerRegistryCredentialModalFragment$data = {
  readonly entityId: string;
  readonly name: string;
  readonly secretFields: ReadonlyArray<string>;
  readonly settings: unknown;
  readonly type: string;
  readonly " $fragmentType": "ContainerRegistryCredentialModalFragment";
};
export type ContainerRegistryCredentialModalFragment$key = {
  readonly " $data"?: ContainerRegistryCredentialModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ContainerRegistryCredentialModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ContainerRegistryCredentialModalFragment",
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
      "name": "name",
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
      "name": "settings",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "secretFields",
      "storageKey": null
    }
  ],
  "type": "Credential",
  "abstractKey": null
};

(node as any).hash = "eaf63542925e032d6b8fc2b4c77aee72";

export default node;
