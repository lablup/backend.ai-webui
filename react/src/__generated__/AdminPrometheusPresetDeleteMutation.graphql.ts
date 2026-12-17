/**
 * @generated SignedSource<<999740d3768fca2102f4a5e0dda78b8a>>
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
    readonly id: string;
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
        "name": "id",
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
    "cacheID": "9b1871e5e8b3de8bccde7b3d40294b40",
    "id": null,
    "metadata": {},
    "name": "AdminPrometheusPresetDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AdminPrometheusPresetDeleteMutation(\n  $id: UUID!\n) {\n  purgeMetricPreset(id: $id) {\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "4670a14e17ad5da8f93e9bd6e799faa4";

export default node;
