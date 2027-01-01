/**
 * @generated SignedSource<<5ba7a66dd99802c503ff86730992dfad>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ContainerLogModalSessionQuery$variables = {
  sessionId: string;
};
export type ContainerLogModalSessionQuery$data = {
  readonly session: {
    readonly id: string;
    readonly terminatedAt: string | null | undefined;
  } | null | undefined;
};
export type ContainerLogModalSessionQuery = {
  response: ContainerLogModalSessionQuery$data;
  variables: ContainerLogModalSessionQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "sessionId"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "sessionId"
      }
    ],
    "concreteType": "Session",
    "kind": "LinkedField",
    "name": "session",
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
        "name": "terminatedAt",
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
    "name": "ContainerLogModalSessionQuery",
    "selections": (v1/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ContainerLogModalSessionQuery",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "9acf80340274d0ab46501edaf50813bf",
    "id": null,
    "metadata": {},
    "name": "ContainerLogModalSessionQuery",
    "operationKind": "query",
    "text": "query ContainerLogModalSessionQuery(\n  $sessionId: UUID!\n) {\n  session(id: $sessionId) {\n    id\n    terminatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "0f25c575ad8801327cfc665a0facbc26";

export default node;
