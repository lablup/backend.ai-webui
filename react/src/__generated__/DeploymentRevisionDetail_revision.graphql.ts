/**
 * @generated SignedSource<<aac4c0aed4cb24d003e1b9bf3aa6d6d2>>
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

export type DeploymentRevisionDetail_revision$data = {
  readonly clusterMode: ClusterMode;
  readonly clusterSize: number;
  readonly createdAt: string;
  readonly environ: unknown;
  readonly fieldId: string;
  readonly id: string;
  readonly image:
    | {
        readonly entityId: string;
        readonly id: string;
        readonly ' $fragmentSpreads': FragmentRefs<'BAIImageNodeSimpleTagV2Fragment'>;
      }
    | null
    | undefined;
  readonly mounts: ReadonlyArray<{
    readonly mountDestination: string | null | undefined;
    readonly mountPermission: VFolderMountPermission;
    readonly subpath: string | null | undefined;
    readonly vfolderId: string | null | undefined;
  }>;
  readonly resourceOpts: unknown;
  readonly resourceSlots: ReadonlyArray<{
    readonly quantity: string;
    readonly slotName: string;
  }>;
  readonly revisionNumber: number;
  readonly ' $fragmentType': 'DeploymentRevisionDetail_revision';
};
export type DeploymentRevisionDetail_revision$key = {
  readonly ' $data'?: DeploymentRevisionDetail_revision$data;
  readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionDetail_revision'>;
};

const node: ReaderFragment = (function () {
  var v0 = {
    alias: null,
    args: null,
    kind: 'ScalarField',
    name: 'id',
    storageKey: null,
  };
  return {
    argumentDefinitions: [],
    kind: 'Fragment',
    metadata: null,
    name: 'DeploymentRevisionDetail_revision',
    selections: [
      v0 /*: any*/,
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
        name: 'createdAt',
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
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'subpath',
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
            name: 'entityId',
            storageKey: null,
          },
          {
            args: null,
            kind: 'FragmentSpread',
            name: 'BAIImageNodeSimpleTagV2Fragment',
          },
        ],
        storageKey: null,
      },
    ],
    type: 'DeploymentRevision',
    abstractKey: null,
  };
})();

(node as any).hash = 'dc85781abe1624fb262cd463fd5c228a';

export default node;
