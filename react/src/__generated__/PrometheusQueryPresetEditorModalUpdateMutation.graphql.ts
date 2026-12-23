/**
 * @generated SignedSource<<74ca0c33dd374ca76db55b353750dfbe>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
export type UpdateMetricPresetInput = {
  categoryId?: string | null | undefined;
  description?: string | null | undefined;
  filterLabels?: ReadonlyArray<string> | null | undefined;
  groupLabels?: ReadonlyArray<string> | null | undefined;
  metricName?: string | null | undefined;
  name?: string | null | undefined;
  queryTemplate?: string | null | undefined;
  rank?: number | null | undefined;
  targetType?: MetricPresetTargetType | null | undefined;
  timeWindow?: string | null | undefined;
};
export type PrometheusQueryPresetEditorModalUpdateMutation$variables = {
  id: string;
  input: UpdateMetricPresetInput;
};
export type PrometheusQueryPresetEditorModalUpdateMutation$data = {
  readonly updateMetricPreset: {
    readonly category: {
      readonly entityId: string;
      readonly name: string;
    } | null | undefined;
    readonly categoryId: string | null | undefined;
    readonly description: string | null | undefined;
    readonly entityId: string;
    readonly filterLabels: ReadonlyArray<string>;
    readonly groupLabels: ReadonlyArray<string>;
    readonly metricName: string;
    readonly name: string;
    readonly queryTemplate: string;
    readonly rank: number;
    readonly targetType: MetricPresetTargetType | null | undefined;
    readonly timeWindow: string | null | undefined;
    readonly updatedAt: string;
  };
};
export type PrometheusQueryPresetEditorModalUpdateMutation = {
  response: PrometheusQueryPresetEditorModalUpdateMutation$data;
  variables: PrometheusQueryPresetEditorModalUpdateMutation$variables;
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
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "entityId",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v3 = [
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
    "concreteType": "MetricPreset",
    "kind": "LinkedField",
    "name": "updateMetricPreset",
    "plural": false,
    "selections": [
      (v1/*: any*/),
      (v2/*: any*/),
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
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "MetricPresetCategory",
        "kind": "LinkedField",
        "name": "category",
        "plural": false,
        "selections": [
          (v1/*: any*/),
          (v2/*: any*/)
        ],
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
    "name": "PrometheusQueryPresetEditorModalUpdateMutation",
    "selections": (v3/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "PrometheusQueryPresetEditorModalUpdateMutation",
    "selections": (v3/*: any*/)
  },
  "params": {
    "cacheID": "fec8b54f4192eba3f6502694e8c3fffc",
    "id": null,
    "metadata": {},
    "name": "PrometheusQueryPresetEditorModalUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation PrometheusQueryPresetEditorModalUpdateMutation(\n  $id: UUID!\n  $input: UpdateMetricPresetInput!\n) {\n  updateMetricPreset(id: $id, input: $input) {\n    entityId\n    name\n    description\n    rank\n    categoryId\n    metricName\n    queryTemplate\n    timeWindow\n    filterLabels\n    groupLabels\n    targetType\n    updatedAt\n    category {\n      entityId\n      name\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "de9b8e515028005ced41e3643354a753";

export default node;
