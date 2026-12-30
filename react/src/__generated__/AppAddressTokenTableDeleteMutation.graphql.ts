/**
 * @generated SignedSource<<58efd2149ebd9416303dc3437b93cc15>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AppAddressTokenTableDeleteMutation$variables = {
  id: string;
};
export type AppAddressTokenTableDeleteMutation$data = {
  readonly purgeIngressAccessToken: {
    readonly fieldId: string;
  };
};
export type AppAddressTokenTableDeleteMutation = {
  response: AppAddressTokenTableDeleteMutation$data;
  variables: AppAddressTokenTableDeleteMutation$variables;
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
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "id",
        "variableName": "id"
      }
    ],
    "concreteType": "IngressAccessToken",
    "kind": "LinkedField",
    "name": "purgeIngressAccessToken",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "fieldId",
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
    "name": "AppAddressTokenTableDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AppAddressTokenTableDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "413951948d87425b655afd6331a2c304",
    "id": null,
    "metadata": {},
    "name": "AppAddressTokenTableDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AppAddressTokenTableDeleteMutation(\n  $id: UUID!\n) {\n  purgeIngressAccessToken(id: $id) {\n    fieldId\n  }\n}\n"
  }
};
})();

(node as any).hash = "350dc205e173e67e6e879ed8d185f324";

export default node;
