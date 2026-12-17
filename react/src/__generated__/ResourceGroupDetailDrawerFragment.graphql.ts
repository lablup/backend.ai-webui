/**
 * @generated SignedSource<<f37a16c646a7938a6f2617ce8fe48ec7>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ResourceGroupDetailDrawerFragment$data = {
  readonly allowedSessionTypes: ReadonlyArray<SessionType>;
  readonly createdAt: string;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly entityLabels: {
    readonly " $fragmentSpreads": FragmentRefs<"BAIEntityLabelTokensFragment">;
  };
  readonly isActive: boolean;
  readonly isPublic: boolean;
  readonly name: string;
  readonly schedulingProfile: {
    readonly name: string;
    readonly pendingTimeoutSeconds: number;
    readonly scheduler: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupSettingModalFragment">;
  readonly " $fragmentType": "ResourceGroupDetailDrawerFragment";
};
export type ResourceGroupDetailDrawerFragment$key = {
  readonly " $data"?: ResourceGroupDetailDrawerFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ResourceGroupDetailDrawerFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ResourceGroupDetailDrawerFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "entityId",
      "storageKey": null
    },
    (v0/*: any*/),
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
      "name": "isActive",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "isPublic",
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
      "name": "allowedSessionTypes",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "SchedulingProfile",
      "kind": "LinkedField",
      "name": "schedulingProfile",
      "plural": false,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "scheduler",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "pendingTimeoutSeconds",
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
      "concreteType": "EntityLabelPage",
      "kind": "LinkedField",
      "name": "entityLabels",
      "plural": false,
      "selections": [
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "BAIEntityLabelTokensFragment"
        }
      ],
      "storageKey": "entityLabels(limit:100)"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ResourceGroupSettingModalFragment"
    }
  ],
  "type": "ResourceGroup",
  "abstractKey": null
};
})();

(node as any).hash = "f0d901b7a5a1433277b0a93b04561b8f";

export default node;
