/**
 * @generated SignedSource<<036546068b6fbb6c7f6998df79fd7d85>>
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
        }
      ],
      "storageKey": "entityLabels(limit:100,orderBy:[{\"key\":\"ASC\"}])"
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

(node as any).hash = "f38e61be1589c37c9bd191ccb669c24b";

export default node;
