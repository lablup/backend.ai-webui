/**
 * @generated SignedSource<<3da6a88e5e2092c6e29a3668b8f768d4>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ReaderFragment } from 'relay-runtime';
import { FragmentRefs } from 'relay-runtime';

export type DeploymentRevisionCompareDrawer_modelRevision$data = {
  readonly modelDefinitionOverride: unknown | null | undefined;
  readonly modelMountConfig: {
    readonly definitionPath: string | null | undefined;
    readonly mountDestination: string;
    readonly subpath: string | null | undefined;
    readonly vfolder:
      | {
          readonly name: string;
        }
      | null
      | undefined;
    readonly vfolderId: string | null | undefined;
  };
  readonly presetValues: ReadonlyArray<{
    readonly key: string;
    readonly runtimeVariantPresetId: string | null | undefined;
    readonly value: string;
  }>;
  readonly runtimeVariant:
    | {
        readonly name: string;
        readonly presets: {
          readonly items: ReadonlyArray<{
            readonly displayName: string | null | undefined;
            readonly entityId: string;
            readonly key: string;
            readonly name: string;
          }>;
        };
      }
    | null
    | undefined;
  readonly ' $fragmentType': 'DeploymentRevisionCompareDrawer_modelRevision';
};
export type DeploymentRevisionCompareDrawer_modelRevision$key = {
  readonly ' $data'?: DeploymentRevisionCompareDrawer_modelRevision$data;
  readonly ' $fragmentSpreads': FragmentRefs<'DeploymentRevisionCompareDrawer_modelRevision'>;
};

const node: ReaderFragment = (function () {
  var v0 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    },
    v1 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'key',
      storageKey: null,
    };
  return {
    argumentDefinitions: [],
    kind: 'Fragment',
    metadata: null,
    name: 'DeploymentRevisionCompareDrawer_modelRevision',
    selections: [
      {
        alias: null,
        args: null,
        concreteType: 'RuntimeVariant',
        kind: 'LinkedField',
        name: 'runtimeVariant',
        plural: false,
        selections: [
          v0 /*: any*/,
          {
            alias: null,
            args: [
              {
                kind: 'Literal',
                name: 'limit',
                value: 100,
              },
            ],
            concreteType: 'RuntimeVariantPresetPage',
            kind: 'LinkedField',
            name: 'presets',
            plural: false,
            selections: [
              {
                alias: null,
                args: null,
                concreteType: 'RuntimeVariantPreset',
                kind: 'LinkedField',
                name: 'items',
                plural: true,
                selections: [
                  {
                    alias: null,
                    args: null,
                    kind: 'ScalarField',
                    name: 'entityId',
                    storageKey: null,
                  },
                  v0 /*: any*/,
                  {
                    alias: null,
                    args: null,
                    kind: 'ScalarField',
                    name: 'displayName',
                    storageKey: null,
                  },
                  v1 /*: any*/,
                ],
                storageKey: null,
              },
            ],
            storageKey: 'presets(limit:100)',
          },
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'DeploymentRevisionPresetValue',
        kind: 'LinkedField',
        name: 'presetValues',
        plural: true,
        selections: [
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'runtimeVariantPresetId',
            storageKey: null,
          },
          v1 /*: any*/,
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'value',
            storageKey: null,
          },
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        concreteType: 'ModelMountConfig',
        kind: 'LinkedField',
        name: 'modelMountConfig',
        plural: false,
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
            name: 'definitionPath',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            kind: 'ScalarField',
            name: 'subpath',
            storageKey: null,
          },
          {
            alias: null,
            args: null,
            concreteType: 'VFolder',
            kind: 'LinkedField',
            name: 'vfolder',
            plural: false,
            selections: [v0 /*: any*/],
            storageKey: null,
          },
        ],
        storageKey: null,
      },
      {
        alias: null,
        args: null,
        kind: 'ScalarField',
        name: 'modelDefinitionOverride',
        storageKey: null,
      },
    ],
    type: 'ModelRevision',
    abstractKey: null,
  };
})();

(node as any).hash = '587a8af7ef1c5b42550ddd9c9d8f3025';

export default node;
