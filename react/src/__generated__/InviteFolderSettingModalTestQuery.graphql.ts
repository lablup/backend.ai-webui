/**
 * @generated SignedSource<<2e60ba2bdbd05a2d22a32537ac1cd2cf>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type InviteFolderSettingModalTestQuery$variables = {
  vfolderId: string;
};
export type InviteFolderSettingModalTestQuery$data = {
  readonly vfolder: {
    readonly " $fragmentSpreads": FragmentRefs<"InviteFolderSettingModalFragment">;
  } | null | undefined;
};
export type InviteFolderSettingModalTestQuery = {
  response: InviteFolderSettingModalTestQuery$data;
  variables: InviteFolderSettingModalTestQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "vfolderId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "vfolderId"
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "InviteFolderSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "InviteFolderSettingModalFragment"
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "InviteFolderSettingModalTestQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "entityId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "name",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "usageMode",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "defaultMountPermission",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "projectId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "quotaScopeId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "ownerProjectType",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "permissions",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "398aa915f90a8fa2b1cbbf23b1a82322",
    "id": null,
    "metadata": {},
    "name": "InviteFolderSettingModalTestQuery",
    "operationKind": "query",
    "text": "query InviteFolderSettingModalTestQuery(\n  $vfolderId: UUID!\n) {\n  vfolder(id: $vfolderId) {\n    ...InviteFolderSettingModalFragment\n    id\n  }\n}\n\nfragment InviteFolderSettingModalFragment on VFolder {\n  id\n  entityId\n  name\n  usageMode\n  defaultMountPermission\n  projectId\n  quotaScopeId\n  ownerProjectType\n  permissions\n}\n"
  }
};
})();

(node as any).hash = "4b29794e166ee189fe35419c0d93f1c3";

export default node;
