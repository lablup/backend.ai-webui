/**
 * @generated SignedSource<<71a43144a67c39e571ad13dfe367ad1d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type UpdateSessionInput = {
  name?: string | null | undefined;
  tag?: string | null | undefined;
  tier?: number | null | undefined;
};
export type EditSessionPriorityModalMutation$variables = {
  id: string;
  input: UpdateSessionInput;
};
export type EditSessionPriorityModalMutation$data = {
  readonly updateSession: {
    readonly id: string;
    readonly priority: number;
    readonly tier: number;
  };
};
export type EditSessionPriorityModalMutation = {
  response: EditSessionPriorityModalMutation$data;
  variables: EditSessionPriorityModalMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "updateSession",
    "plural": false,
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
        "name": "tier",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "priority",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "EditSessionPriorityModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "EditSessionPriorityModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "c97f163260a5c9789b24f8cd94006870",
    "id": null,
    "metadata": {},
    "name": "EditSessionPriorityModalMutation",
    "operationKind": "mutation",
    "text": "mutation EditSessionPriorityModalMutation(\n  $id: UUID!\n  $input: UpdateSessionInput!\n) {\n  updateSession(id: $id, input: $input) {\n    id\n    tier\n    priority\n  }\n}\n"
  }
};
})();

(node as any).hash = "e98307e2e18202f412f0b067c712f507";

export default node;
