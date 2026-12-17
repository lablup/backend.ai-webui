/**
 * @generated SignedSource<<ff1ed0c8f100597262d2851d8ada4c67>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type PrometheusQueryPresetTableFragment$data = ReadonlyArray<{
  readonly category: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  } | null | undefined;
  readonly categoryId: string | null | undefined;
  readonly createdAt: string;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly filterLabels: ReadonlyArray<string>;
  readonly groupLabels: ReadonlyArray<string>;
  readonly id: string;
  readonly metricName: string;
  readonly name: string;
  readonly queryTemplate: string;
  readonly rank: number;
  readonly targetType: MetricPresetTargetType | null | undefined;
  readonly timeWindow: string | null | undefined;
  readonly updatedAt: string;
  readonly " $fragmentSpreads": FragmentRefs<"PrometheusQueryPresetEditorModalFragment">;
  readonly " $fragmentType": "PrometheusQueryPresetTableFragment";
}>;
export type PrometheusQueryPresetTableFragment$key = ReadonlyArray<{
  readonly " $data"?: PrometheusQueryPresetTableFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"PrometheusQueryPresetTableFragment">;
}>;

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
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
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": {
    "plural": true
  },
  "name": "PrometheusQueryPresetTableFragment",
  "selections": [
    (v0/*: any*/),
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
      "name": "targetType",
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
      "name": "createdAt",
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
        (v0/*: any*/),
        (v1/*: any*/),
        (v2/*: any*/)
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "PrometheusQueryPresetEditorModalFragment"
    }
  ],
  "type": "MetricPreset",
  "abstractKey": null
};
})();

(node as any).hash = "2fe3d13422a95a3cf873579df4b9626f";

export default node;
