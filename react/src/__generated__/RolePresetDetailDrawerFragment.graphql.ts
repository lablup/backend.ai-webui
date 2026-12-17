/**
 * @generated SignedSource<<a0d275594862e9c15a65d9c6636a1861>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type RolePresetState = "DELETED" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type RolePresetDetailDrawerFragment$data = {
  readonly autoAssign: boolean;
  readonly createdAt: string;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly scopeType: string;
  readonly state: RolePresetState;
  readonly updatedAt: string;
  readonly " $fragmentSpreads": FragmentRefs<"RolePresetPermissionTableFragment">;
  readonly " $fragmentType": "RolePresetDetailDrawerFragment";
};
export type RolePresetDetailDrawerFragment$key = {
  readonly " $data"?: RolePresetDetailDrawerFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"RolePresetDetailDrawerFragment">;
};

import RolePresetDetailDrawerRefetchQuery_graphql from './RolePresetDetailDrawerRefetchQuery.graphql';

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "refetch": {
      "connection": null,
      "fragmentPathInResult": [
        "node"
      ],
      "operation": RolePresetDetailDrawerRefetchQuery_graphql,
      "identifierInfo": {
        "identifierField": "id",
        "identifierQueryVariableName": "id"
      }
    }
  },
  "name": "RolePresetDetailDrawerFragment",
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
      "name": "scopeType",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "autoAssign",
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
      "args": null,
      "kind": "FragmentSpread",
      "name": "RolePresetPermissionTableFragment"
    }
  ],
  "type": "RolePreset",
  "abstractKey": null
};

(node as any).hash = "a81d5e8e4eb501a581d10cbc3beba296";

export default node;
