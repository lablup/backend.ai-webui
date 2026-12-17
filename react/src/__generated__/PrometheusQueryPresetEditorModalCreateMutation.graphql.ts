/**
 * @generated SignedSource<<b7d7d7e28b776620541bd2c0fd1e7f14>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type CreateMetricPresetInput = {
  categoryId?: string | null | undefined;
  description?: string | null | undefined;
  filterLabels: ReadonlyArray<string>;
  groupLabels: ReadonlyArray<string>;
  metricName: string;
  name: string;
  queryTemplate: string;
  rank?: number | null | undefined;
  targetType?: MetricPresetTargetType | null | undefined;
  timeWindow?: string | null | undefined;
};
export type PrometheusQueryPresetEditorModalCreateMutation$variables = {
  input: CreateMetricPresetInput;
};
export type PrometheusQueryPresetEditorModalCreateMutation$data = {
  readonly adminCreateMetricPreset: {
    readonly categoryId: string | null | undefined;
    readonly description: string | null | undefined;
    readonly filterLabels: ReadonlyArray<string>;
    readonly groupLabels: ReadonlyArray<string>;
    readonly id: string;
    readonly metricName: string;
    readonly name: string;
    readonly queryTemplate: string;
    readonly rank: number;
    readonly targetType: MetricPresetTargetType | null | undefined;
    readonly timeWindow: string | null | undefined;
  };
};
export type PrometheusQueryPresetEditorModalCreateMutation = {
  response: PrometheusQueryPresetEditorModalCreateMutation$data;
  variables: PrometheusQueryPresetEditorModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "MetricPreset",
    "kind": "LinkedField",
    "name": "adminCreateMetricPreset",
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
        "name": "name",
        "storageKey": null
      },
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
        "name": "rank",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "categoryId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "metricName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "queryTemplate",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "timeWindow",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "filterLabels",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "groupLabels",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "targetType",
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
    "name": "PrometheusQueryPresetEditorModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PrometheusQueryPresetEditorModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "3cd683f4e0363eec403eaf5665f86e64",
    "id": null,
    "metadata": {},
    "name": "PrometheusQueryPresetEditorModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation PrometheusQueryPresetEditorModalCreateMutation(\n  $input: CreateMetricPresetInput!\n) {\n  adminCreateMetricPreset(input: $input) {\n    id\n    name\n    description\n    rank\n    categoryId\n    metricName\n    queryTemplate\n    timeWindow\n    filterLabels\n    groupLabels\n    targetType\n  }\n}\n"
  }
};
})();

(node as any).hash = "1f52e38190109b46e8fd2c3094251460";

export default node;
