/**
 * @generated SignedSource<<d2d88b1d9e5ddc841476c17b94708bc1>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderInlineDataFragment } from 'relay-runtime';
export type VFolderMountPermission = "NONE" | "READ_ONLY" | "READ_WRITE" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type EduAppLauncherTemplateFragment$data = {
  readonly entityId: string;
  readonly kernelGroups: ReadonlyArray<{
    readonly bootstrapScript: string | null | undefined;
    readonly environ: ReadonlyArray<{
      readonly key: string;
      readonly value: string;
    }>;
    readonly image: {
      readonly entityId: string;
    } | null | undefined;
    readonly replicaCount: number;
    readonly resourceSlots: ReadonlyArray<{
      readonly quantity: string;
      readonly slotName: string;
    }>;
    readonly role: string;
    readonly shmem: {
      readonly expr: string;
    } | null | undefined;
    readonly vfolderMounts: ReadonlyArray<{
      readonly mountDestination: string;
      readonly mountPermission: VFolderMountPermission | null | undefined;
      readonly subpath: string;
      readonly vfolder: {
        readonly entityId: string;
      } | null | undefined;
    }>;
  }>;
  readonly " $fragmentType": "EduAppLauncherTemplateFragment";
};
export type EduAppLauncherTemplateFragment$key = {
  readonly " $data"?: EduAppLauncherTemplateFragment$data;
  readonly " $fragmentSpreads": FragmentRefs<"EduAppLauncherTemplateFragment">;
};

const node: ReaderInlineDataFragment = {
  "kind": "InlineDataFragment",
  "name": "EduAppLauncherTemplateFragment"
};

(node as any).hash = "5380778c3c8370b9784210890a162b07";

export default node;
