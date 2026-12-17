/**
 * @generated SignedSource<<841e8d74c961b713724db724e08091ff>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderInlineDataFragment } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type launcherImagesImageFragment$data = {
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
  readonly " $fragmentType": "launcherImagesImageFragment";
};
export type launcherImagesImageFragment$key = {
  readonly " $data"?: launcherImagesImageFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"launcherImagesImageFragment">;
};

const node: ReaderInlineDataFragment = {
  "kind": "InlineDataFragment",
  "name": "launcherImagesImageFragment"
};

(node as any).hash = "0b30c5e4d225ee75552b3f08ff4aead0";

export default node;
