/**
 * @generated SignedSource<<e529e11be94f03efc86ada6018116668>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type SessionState = "CANCELLED" | "CREATING" | "PENDING" | "PREPARING" | "RESERVED" | "RUNNING" | "STOPPED" | "STOPPING" | "TERMINATED" | "TERMINATING" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type SessionWaitingReasonFragment$data = {
  readonly dependencies: ReadonlyArray<{
    readonly entityId: string;
    readonly name: string;
    readonly state: SessionState;
  }>;
  readonly entityId: string;
  readonly state: SessionState;
  readonly " $fragmentType": "SessionWaitingReasonFragment";
};
export type SessionWaitingReasonFragment$key = {
  readonly " $data"?: SessionWaitingReasonFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"SessionWaitingReasonFragment">;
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
  "name": "state",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "SessionWaitingReasonFragment",
  "selections": [
    (v0/*: any*/),
    (v1/*: any*/),
    {
      "alias": null,
      "args": null,
      "concreteType": "Session",
      "kind": "LinkedField",
      "name": "dependencies",
      "plural": true,
      "selections": [
        (v0/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "name",
          "storageKey": null
        },
        (v1/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "type": "Session",
  "abstractKey": null
};
})();

(node as any).hash = "14c7a8dfbd38b3e7fadd9ba95fa5a85d";

export default node;
