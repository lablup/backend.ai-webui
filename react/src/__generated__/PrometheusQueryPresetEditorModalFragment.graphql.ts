/**
 * @generated SignedSource<<a4e8df23e8f2e9795f695b36bf2fb8a2>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MetricPresetTargetType = "AGENT" | "SESSION" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type PrometheusQueryPresetEditorModalFragment$data = {
  readonly categoryId: string | null | undefined;
  readonly description: string | null | undefined;
  readonly entityId: string;
  readonly filterLabels: ReadonlyArray<string>;
  readonly groupLabels: ReadonlyArray<string>;
  readonly id: string;
  readonly metricName: string;
  readonly name: string;
  readonly queryTemplate: string;
  readonly targetType: MetricPresetTargetType | null | undefined;
  readonly timeWindow: string | null | undefined;
  readonly " $fragmentType": "PrometheusQueryPresetEditorModalFragment";
};
export type PrometheusQueryPresetEditorModalFragment$key = {
  readonly " $data"?: PrometheusQueryPresetEditorModalFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"PrometheusQueryPresetEditorModalFragment">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "PrometheusQueryPresetEditorModalFragment",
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
      "name": "entityId",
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
  "type": "MetricPreset",
  "abstractKey": null
};

(node as any).hash = "b18d56571ebed25fedefbdd828131118";

export default node;
