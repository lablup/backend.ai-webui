/**
 * @generated SignedSource<<5158a56f1b42e5f21a36f61a5d3f2df0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type AdminPrometheusPresetDeleteMutation$variables = {
  id: string;
};
export type AdminPrometheusPresetDeleteMutation$data = {
  readonly purgeMetricPreset: {
    readonly entityId: string;
  };
};
export type AdminPrometheusPresetDeleteMutation = {
  response: AdminPrometheusPresetDeleteMutation$data;
  variables: AdminPrometheusPresetDeleteMutation$variables;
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
    "concreteType": "MetricPreset",
    "kind": "LinkedField",
    "name": "purgeMetricPreset",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "entityId",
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
    "name": "AdminPrometheusPresetDeleteMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "AdminPrometheusPresetDeleteMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "4bdf1d6efbb92764fa6525feef918392",
    "id": null,
    "metadata": {},
    "name": "AdminPrometheusPresetDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminPrometheusPresetDeleteMutation(\n  $id: UUID!\n) {\n  purgeMetricPreset(id: $id) {\n    entityId\n  }\n}\n"
  }
};
})();

(node as any).hash = "d4fd396d040384cfd7b6364b4186b86f";

export default node;
