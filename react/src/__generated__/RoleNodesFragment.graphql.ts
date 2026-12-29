/**
 * @generated SignedSource<<25b34538d95f29847e9a5a9bde35d330>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type RoleSource = "CUSTOM" | "SYSTEM" | "%future added value";
export type RoleState = "DELETED" | "READY" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type RoleNodesFragment$data = ReadonlyArray<{
  readonly autoAssign: boolean;
  readonly createdAt: string;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly entityLabels: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelSettingModalFragment" | "BAIEntityLabelTokensFragment">;
  };
  readonly id: string;
  readonly name: string;
  readonly rolePreset: {
    readonly name: string;
  } | null | undefined;
  readonly rolePresetId: string | null | undefined;
  readonly scope: {
    readonly email?: string;
    readonly name?: string;
  } | null | undefined;
  readonly scopeId: string;
  readonly scopeType: string;
  readonly source: RoleSource;
  readonly state: RoleState;
  readonly updatedAt: string;
  readonly " $fragmentType": "RoleNodesFragment";
} | null | undefined>;
export type RoleNodesFragment$key = ReadonlyArray<{
  readonly " $data"?: RoleNodesFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"RoleNodesFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v1 = [
  (v0/*: any*/)
];
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "RoleNodesFragment",
  "selections": [
    {
      "kind": "RequiredField",
      "field": {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "id",
        "storageKey": null
      },
      "action": "NONE"
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    {
      "kind": "RequiredField",
      "field": (v0/*: any*/),
      "action": "NONE"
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
      "kind": "ScalarField",
      "name": "source",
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
      "name": "autoAssign",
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
      "kind": "ScalarField",
      "name": "scopeType",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "scopeId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "rolePresetId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "RolePreset",
      "kind": "LinkedField",
      "name": "rolePreset",
      "plural": false,
      "selections": (v1/*: any*/),
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": null,
      "kind": "LinkedField",
      "name": "scope",
      "plural": false,
      "selections": [
        {
          "kind": "InlineFragment",
          "selections": (v1/*: any*/),
          "type": "Domain",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": (v1/*: any*/),
          "type": "Project",
          "abstractKey": null
        },
        {
          "kind": "InlineFragment",
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "email",
              "storageKey": null
            }
          ],
          "type": "User",
          "abstractKey": null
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
        },
        {
          "kind": "Literal",
          "name": "orderBy",
          "value": [
            {
              "key": "ASC"
            }
          ]
        }
      ],
      "concreteType": "EntityLabelPage",
      "kind": "LinkedField",
      "name": "entityLabels",
      "plural": false,
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelTokensFragment"
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelSettingModalFragment"
        }
      ],
      "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
    }
  ],
  "type": "Role",
  "abstractKey": null
};
})();

(node as any).hash = "5fc24e6f6c615eb2f6fefc45016d628d";

export default node;
