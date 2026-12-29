/**
 * @generated SignedSource<<c16537ffebfcb006a394a918e45690ef>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ModelDeploymentModelMetadataQuery$variables = {
  id: string;
};
export type ModelDeploymentModelMetadataQuery$data = {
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
export type ModelDeploymentModelMetadataQuery = {
  response: ModelDeploymentModelMetadataQuery$data;
  variables: ModelDeploymentModelMetadataQuery$variables;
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
    "name": "ModelDeploymentModelMetadataQuery",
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
    "name": "ModelDeploymentModelMetadataQuery",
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
    "cacheID": "c072dbb86e3986ec84bf593af096758e",
    "id": null,
    "metadata": {},
    "name": "ModelDeploymentModelMetadataQuery",
    "operationKind": "query",
    "text": "query ModelDeploymentModelMetadataQuery(\n  $id: UUID!\n) {\n  modelDeployment(id: $id) {\n    currentRevision {\n      id\n      modelMountConfig {\n        vfolderId\n        vfolder {\n          id\n          entityId\n          name\n        }\n      }\n      runtimeVariant {\n        id\n        name\n      }\n      revisionPreset {\n        id\n        name\n      }\n    }\n    revisions(limit: 10) {\n      items {\n        deploymentRevisionId\n        id\n        modelMountConfig {\n          vfolderId\n          vfolder {\n            id\n            entityId\n            name\n          }\n        }\n        runtimeVariant {\n          id\n          name\n        }\n        revisionPreset {\n          id\n          name\n        }\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "2a4423d9abc3e8032135ff94bcc556d8";

export default node;
