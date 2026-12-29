/**
 * @generated SignedSource<<cb96f5ba64efda02643fe06b93afb59d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelDeploymentSummaryQuery$variables = {
  id: string;
};
export type ModelDeploymentSummaryQuery$data = {
  readonly modelDeployment: {
    readonly currentRevision: {
      readonly id: string;
      readonly modelMountConfig: {
        readonly vfolder: {
          readonly entityId: string;
          readonly id: string;
          readonly name: string;
        } | null | undefined;
        readonly vfolderId: string | null | undefined;
      };
      readonly revisionPreset: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
      readonly runtimeVariant: {
        readonly id: string;
        readonly name: string;
      } | null | undefined;
    } | null | undefined;
    readonly revisions: {
      readonly items: ReadonlyArray<{
        readonly deploymentRevisionId: string | null | undefined;
        readonly id: string;
        readonly modelMountConfig: {
          readonly vfolder: {
            readonly entityId: string;
            readonly id: string;
            readonly name: string;
          } | null | undefined;
          readonly vfolderId: string | null | undefined;
        };
        readonly revisionPreset: {
          readonly id: string;
          readonly name: string;
        } | null | undefined;
        readonly runtimeVariant: {
          readonly id: string;
          readonly name: string;
        } | null | undefined;
      }>;
    };
  };
};
export type ModelDeploymentSummaryQuery = {
  response: ModelDeploymentSummaryQuery$data;
  variables: ModelDeploymentSummaryQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "id"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "id"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "concreteType": "ModelMountConfig",
  "kind": "LinkedField",
  "name": "modelMountConfig",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "vfolderId",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "VFolder",
      "kind": "LinkedField",
      "name": "vfolder",
      "plural": false,
      "selections": [
        (v2/*: any*/),
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "entityId",
          "storageKey": null
        },
        (v3/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": null
},
v5 = [
  (v2/*: any*/),
  (v3/*: any*/)
],
v6 = {
  "alias": null,
  "args": null,
  "concreteType": "RuntimeVariant",
  "kind": "LinkedField",
  "name": "runtimeVariant",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": null
},
v7 = {
  "alias": null,
  "args": null,
  "concreteType": "DeploymentRevisionPreset",
  "kind": "LinkedField",
  "name": "revisionPreset",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": null
},
v8 = {
  "alias": null,
  "args": null,
  "concreteType": "ModelRevision",
  "kind": "LinkedField",
  "name": "currentRevision",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v4/*: any*/),
    (v6/*: any*/),
    (v7/*: any*/)
  ],
  "storageKey": null
},
v9 = {
  "alias": null,
  "args": [
    {
      "kind": "Literal",
      "name": "limit",
      "value": 10
    }
  ],
  "concreteType": "ModelRevisionPage",
  "kind": "LinkedField",
  "name": "revisions",
  "plural": false,
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "ModelRevision",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "deploymentRevisionId",
          "storageKey": null
        },
        (v2/*: any*/),
        (v4/*: any*/),
        (v6/*: any*/),
        (v7/*: any*/)
      ],
      "storageKey": null
    }
  ],
  "storageKey": "revisions(limit:10)"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "ModelDeploymentSummaryQuery",
    "selections": [
      {
        "kind": "RequiredField",
        "field": {
          "alias": null,
          "args": (v1/*: any*/),
          "concreteType": "ModelDeployment",
          "kind": "LinkedField",
          "name": "modelDeployment",
          "plural": false,
          "selections": [
            (v8/*: any*/),
            (v9/*: any*/)
          ],
          "storageKey": null
        },
        "action": "THROW"
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "ModelDeploymentSummaryQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "ModelDeployment",
        "kind": "LinkedField",
        "name": "modelDeployment",
        "plural": false,
        "selections": [
          (v8/*: any*/),
          (v9/*: any*/),
          (v2/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "3f4c2a63046f73d6d236b81ea18d6ee1",
    "id": null,
    "metadata": {},
    "name": "ModelDeploymentSummaryQuery",
    "operationKind": "query",
    "text": "query ModelDeploymentSummaryQuery(\n  $id: UUID!\n) {\n  modelDeployment(id: $id) {\n    currentRevision {\n      id\n      modelMountConfig {\n        vfolderId\n        vfolder {\n          id\n          entityId\n          name\n        }\n      }\n      runtimeVariant {\n        id\n        name\n      }\n      revisionPreset {\n        id\n        name\n      }\n    }\n    revisions(limit: 10) {\n      items {\n        deploymentRevisionId\n        id\n        modelMountConfig {\n          vfolderId\n          vfolder {\n            id\n            entityId\n            name\n          }\n        }\n        runtimeVariant {\n          id\n          name\n        }\n        revisionPreset {\n          id\n          name\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "977eb8f0c13c195ecfad9782cb4b2238";

export default node;
