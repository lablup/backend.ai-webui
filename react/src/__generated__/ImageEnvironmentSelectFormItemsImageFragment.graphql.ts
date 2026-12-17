/**
 * @generated SignedSource<<881032816e2b8690bb7a92edcd8ef2ca>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderInlineDataFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type ImageEnvironmentSelectFormItemsImageFragment$data = {
  readonly accelerators: ReadonlyArray<string>;
  readonly architecture: string;
  readonly entityId: string;
  readonly image: string;
  readonly labels: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly name: string;
  readonly registryHost: string;
  readonly resourceLimits: ReadonlyArray<{
    readonly max: string | null | undefined;
    readonly min: string | null | undefined;
    readonly slotName: string;
  }>;
  readonly tag: string | null | undefined;
  readonly " $fragmentType": "ImageEnvironmentSelectFormItemsImageFragment";
};
export type ImageEnvironmentSelectFormItemsImageFragment$key = {
  readonly " $data"?: ImageEnvironmentSelectFormItemsImageFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"ImageEnvironmentSelectFormItemsImageFragment">;
};

const node: ReaderInlineDataFragment = {
  "kind": "InlineDataFragment",
  "name": "ImageEnvironmentSelectFormItemsImageFragment"
};

(node as any).hash = "947856f93417f078cadb45203c0cc8d7";

export default node;
