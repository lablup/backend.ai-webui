/**
 * @generated SignedSource<<169dda249bd38261ede9df37a55edeb3>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type SchedulingProfileListDeleteMutation$variables = {
  id: string;
};
export type SchedulingProfileListDeleteMutation$data = {
  readonly purgeSchedulingProfile: {
    readonly entityId: string;
  };
};
export type SchedulingProfileListDeleteMutation = {
  response: SchedulingProfileListDeleteMutation$data;
  variables: SchedulingProfileListDeleteMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SchedulingProfileListDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "purgeSchedulingProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "SchedulingProfileListDeleteMutation",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "SchedulingProfile",
        "kind": "LinkedField",
        "name": "purgeSchedulingProfile",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "d4a192ce4d32366a4951256326f95862",
    "id": null,
    "metadata": {},
    "name": "SchedulingProfileListDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation SchedulingProfileListDeleteMutation(\n  $id: UUID!\n) {\n  purgeSchedulingProfile(id: $id) {\n    entityId\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "c029cd6e7ff3198962e7efed34c7293a";

export default node;
