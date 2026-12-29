/**
 * @generated SignedSource<<fb844727c2ffe2b027000454d9e064c0>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type ClusterMode = 'MULTI_NODE' | 'SINGLE_NODE' | '%future added value';
export type VFolderMountPermission =
  'NONE' | 'READ_ONLY' | 'READ_WRITE' | '%future added value';

export type DeploymentRevisionCompareDrawer_revision$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly environ: unknown;
  readonly fieldId: string;
  readonly image:
    | {
        readonly architecture: string;
        readonly name: string;
      }
    | null
    | undefined;
  readonly mounts: ReadonlyArray<{
    readonly mountDestination: string | null | undefined;
    readonly mountPermission: VFolderMountPermission;
    readonly vfolderId: string | null | undefined;
  }>;
  readonly resourceGroup:
    | {
        readonly name: string;
      }
    | null
    | undefined;
  readonly resourceOpts: unknown;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly revisionNumber: number;
  readonly ' $fragmentType': 'DeploymentRevisionCompareDrawer_revision';
};
export type DeploymentRevisionCompareDrawer_revision$key = {
  readonly ' $data'?: DeploymentRevisionCompareDrawer_revision$data;
  readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_revision'>;
};

const node: ReaderFragment = (function () {
  var v0 = {
    alias: null,
    args: null,
    kind: 'ScalarField',
    name: 'name',
    storageKey: null,
  };
  return {
    argumentDefinitions: [],
    kind: 'Fragment',
    metadata: null,
    name: 'DeploymentRevisionCompareDrawer_revision',
    selections: [
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'fieldId',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'revisionNumber',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'clusterMode',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'clusterSize',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'ResourceSlotQuantity',
        kind: 'LinkedField',
        name: 'resourceSlots',
        plural: true,
        selections: [
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'slotName',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'quantity',
            storageKey: null,
          },
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'resourceOpts',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'ResourceGroup',
        kind: 'LinkedField',
        name: 'resourceGroup',
        plural: false,
        selections: [v0 /*: any*/],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'environ',
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'DeploymentRevisionMount',
        kind: 'LinkedField',
        name: 'mounts',
        plural: true,
        selections: [
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'vfolderId',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountDestination',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'mountPermission',
            storageKey: null,
          },
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'Image',
        kind: 'LinkedField',
        name: 'image',
        plural: false,
        selections: [
          v0 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'architecture',
            storageKey: null,
          },
        ],
        storageKey: null,
      },
    ],
    type: 'DeploymentRevision',
    abstractKey: null,
  };
})();

(node as any).hash = '63adc404f88988288d60f7ab21cf0ab5';

export default node;
