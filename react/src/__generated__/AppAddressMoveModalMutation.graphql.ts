/**
 * @generated SignedSource<<76a91f399f3d203428b29ce2f5dd3a68>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressFrontendState = "APPLIED" | "FAILED" | "PENDING" | "RELEASING" | "%future added value";
export type IngressPortEnforcement = "PREFERRED" | "STRICT" | "%future added value";
export type MoveIngressFrontendInput = {
  ingressGatewayGroupId: string;
  port?: number | null | undefined;
  portEnforcement?: IngressPortEnforcement | null | undefined;
  subdomain?: string | null | undefined;
};
export type AppAddressMoveModalMutation$variables = {
  id: string;
  input: MoveIngressFrontendInput;
};
export type AppAddressMoveModalMutation$data = {
  readonly moveIngressFrontend: {
    readonly fieldId: string;
    readonly state: IngressFrontendState;
  };
};
export type AppAddressMoveModalMutation = {
  response: AppAddressMoveModalMutation$data;
  variables: AppAddressMoveModalMutation$variables;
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
    "concreteType": "IngressFrontend",
    "kind": "LinkedField",
    "name": "moveIngressFrontend",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fieldId",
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
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AppAddressMoveModalMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressMoveModalMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "1023249608854090a0267f340d537f9f",
    "id": null,
    "metadata": {},
    "name": "AppAddressMoveModalMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressMoveModalMutation(\n  $id: UUID!\n  $input: MoveIngressFrontendInput!\n) {\n  moveIngressFrontend(id: $id, input: $input) {\n    fieldId\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "25d840f7fdf6168df74efe92f94e6987";

export default node;
