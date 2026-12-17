/**
 * @generated SignedSource<<701370f79b7a3cf07f60e0ccb8c48f98>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type VFolderDeployModalQuery$variables = {
  projectId: string;
  vfolderId: string;
};
export type VFolderDeployModalQuery$data = {
  readonly publicDeploymentRevisionPresets: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly id: string;
      readonly name: string;
      readonly runtimeVariantId: string;
      readonly " $fragmentSpreads": FragmentRefs<"DeploymentPresetDetailModalFragment">;
    }>;
  };
  readonly scopedResourceGroups: {
    readonly items: ReadonlyArray<{
      readonly entityId: string;
      readonly isDefault: boolean;
      readonly name: string;
    }>;
  };
  readonly vfolder: {
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
  } | null | undefined;
};
export type VFolderDeployModalQuery = {
  response: VFolderDeployModalQuery$data;
  variables: VFolderDeployModalQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "projectId"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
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
  "name": "entityId",
  "storageKey": null
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": [
    {
      "kind": "Variable",
      "name": "id",
      "variableName": "vfolderId"
    }
  ],
  "concreteType": "VFolder",
  "kind": "LinkedField",
  "name": "vfolder",
  "plural": false,
  "selections": [
    (v2/*: any*/),
    (v3/*: any*/),
    (v4/*: any*/)
  ],
  "storageKey": null
},
v6 = {
  "kind": "Literal",
  "name": "limit",
  "value": 100
},
v7 = [
  (v6/*: any*/),
  {
    "kind": "Literal",
    "name": "orderBy",
    "value": [
      {
        "rank": "ASC"
      }
    ]
  }
],
v8 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "runtimeVariantId",
  "storageKey": null
},
v9 = [
  {
    "kind": "Literal",
    "name": "filter",
    "value": {
      "isActive": true
    }
  },
  (v6/*: any*/),
  {
    "fields": [
      {
        "items": [
          {
            "kind": "Variable",
            "name": "projectIds.0",
            "variableName": "projectId"
          }
        ],
        "kind": "ListValue",
        "name": "projectIds"
      }
    ],
    "kind": "ObjectValue",
    "name": "scope"
  }
],
v10 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "isDefault",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "VFolderDeployModalQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v8/*: any*/),
              {
                "args": null,
                "kind": "FragmentSpread",
                "name": "DeploymentPresetDetailModalFragment"
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v10/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "VFolderDeployModalQuery",
    "selections": [
      (v5/*: any*/),
      {
        "alias": null,
        "args": (v7/*: any*/),
        "concreteType": "DeploymentRevisionPresetPage",
        "kind": "LinkedField",
        "name": "publicDeploymentRevisionPresets",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "DeploymentRevisionPreset",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v2/*: any*/),
              (v3/*: any*/),
              (v4/*: any*/),
              (v8/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": "publicDeploymentRevisionPresets(limit:100,orderBy:[{\"rank\":\"ASC\"}])"
      },
      {
        "alias": null,
        "args": (v9/*: any*/),
        "concreteType": "ResourceGroupPage",
        "kind": "LinkedField",
        "name": "scopedResourceGroups",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "ResourceGroup",
            "kind": "LinkedField",
            "name": "items",
            "plural": true,
            "selections": [
              (v3/*: any*/),
              (v4/*: any*/),
              (v10/*: any*/),
              (v2/*: any*/)
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "671abeb610e703b490b98c8dcc66496c",
    "id": null,
    "metadata": {},
    "name": "VFolderDeployModalQuery",
    "operationKind": "query",
    "text": "query VFolderDeployModalQuery(\n  $vfolderId: UUID!\n  $projectId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    id\n    entityId\n    name\n  }\n  publicDeploymentRevisionPresets(orderBy: [{rank: ASC}], limit: 100) {\n    items {\n      id\n      entityId\n      name\n      runtimeVariantId\n      ...DeploymentPresetDetailModalFragment\n    }\n  }\n  scopedResourceGroups(scope: {projectIds: [$projectId]}, filter: {isActive: true}, limit: 100) {\n    items {\n      entityId\n      name\n      isDefault\n      id\n    }\n  }\n}\n\nfragment DeploymentPresetDetailModalFragment on DeploymentRevisionPreset {\n  id\n  entityId\n  name\n}\n"
  }
};
})();

(node as any).hash = "db14e7d6699827a7b2acb9a0821f5d91";

export default node;
