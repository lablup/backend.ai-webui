/**
 * @generated SignedSource<<c05b582fe651d42bb2b8057cd13d7bb9>>
 * @lightSyntaxTransform
 * @nogrep
 */
/* tslint:disable */
/* eslint-disable */
// @ts-nocheck
import { ConcreteRequest } from 'relay-runtime';

export type DeploymentRevisionDetailMountFolderQuery$variables = {
  id: string;
};
export type DeploymentRevisionDetailMountFolderQuery$data = {
  readonly vfolder:
    | {
        readonly entityId: string;
        readonly name: string;
      }
    | null
    | undefined;
};
export type DeploymentRevisionDetailMountFolderQuery = {
  response: DeploymentRevisionDetailMountFolderQuery$data;
  variables: DeploymentRevisionDetailMountFolderQuery$variables;
};

const node: ConcreteRequest = (function () {
  var v0 = [
      {
        defaultValue: null,
        kind: 'LocalArgument',
        name: 'id',
      },
    ],
    v1 = [
      {
        kind: 'Variable',
        name: 'id',
        variableName: 'id',
      },
    ],
    v2 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'entityId',
      storageKey: null,
    },
    v3 = {
      alias: null,
      args: null,
      kind: 'ScalarField',
      name: 'name',
      storageKey: null,
    };
  return {
    fragment: {
      argumentDefinitions: v0 /*: any*/,
      kind: 'Fragment',
      metadata: null,
      name: 'DeploymentRevisionDetailMountFolderQuery',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'VFolder',
          kind: 'LinkedField',
          name: 'vfolder',
          plural: false,
          selections: [v2 /*: any*/, v3 /*: any*/],
          storageKey: null,
        },
      ],
      type: 'Query',
      abstractKey: null,
    },
    kind: 'Request',
    operation: {
      argumentDefinitions: v0 /*: any*/,
      kind: 'Operation',
      name: 'DeploymentRevisionDetailMountFolderQuery',
      selections: [
        {
          alias: null,
          args: v1 /*: any*/,
          concreteType: 'VFolder',
          kind: 'LinkedField',
          name: 'vfolder',
          plural: false,
          selections: [
            v2 /*: any*/,
            v3 /*: any*/,
            {
              alias: null,
              args: null,
              kind: 'ScalarField',
              name: 'id',
              storageKey: null,
            },
          ],
          storageKey: null,
        },
      ],
    },
    params: {
      cacheID: '9a761ba62e266c3e74f6c2239ff269ef',
      id: null,
      metadata: {},
      name: 'DeploymentRevisionDetailMountFolderQuery',
      operationKind: 'query',
      text: 'query DeploymentRevisionDetailMountFolderQuery(\n  $id: UUID!\n) {\n  vfolder(id: $id) {\n    entityId\n    name\n    id\n  }\n}\n',
    },
  };
})();

(node as any).hash = '8a2552123b5f5b1125941d495c68f1b2';

export default node;
