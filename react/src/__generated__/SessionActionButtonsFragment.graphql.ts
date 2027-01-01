/**
 * @generated SignedSource<<5c8cf6832d499d64a9f05f8651a7ce2e>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionAppProtocol = "HTTP" | "TCP" | "%future added value";
export type SessionDesiredState = "RUNNING" | "STOPPED" | "TERMINATED" | "%future added value";
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
export type SessionType = "BATCH" | "INFERENCE" | "INTERACTIVE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionActionButtonsFragment$data = {
  readonly apps: ReadonlyArray<{
    readonly name: string;
    readonly protocol: SessionAppProtocol;
  }>;
  readonly desiredState: SessionDesiredState;
  readonly entityId: string;
  readonly id: string;
  readonly name: string;
  readonly sessionType: SessionType;
  readonly state: SessionState;
  readonly user: {
    readonly entityId: string;
  } | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"ContainerLogModalFragment" | "TerminateSessionModalFragment" | "useBackendAIAppLauncherFragment">;
  readonly " $fragmentType": "SessionActionButtonsFragment";
};
export type SessionActionButtonsFragment$key = {
  readonly " $data"?: SessionActionButtonsFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionActionButtonsFragment">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v1 = {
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
  "name": "SessionActionButtonsFragment",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "id",
      "storageKey": null
    },
    (v0/*: any*/),
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "sessionType",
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
      "concreteType": "SessionApp",
      "kind": "LinkedField",
      "name": "apps",
      "plural": true,
      "selections": [
        (v1/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "protocol",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "useBackendAIAppLauncherFragment"
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "User",
      "kind": "LinkedField",
      "name": "user",
      "plural": false,
      "selections": [
        (v0/*: any*/)
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "TerminateSessionModalFragment"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "ContainerLogModalFragment"
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "ca205eeb27bea92ca67a565aab2b963f";

export default node;
