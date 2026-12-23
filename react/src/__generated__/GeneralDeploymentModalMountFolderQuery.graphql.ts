/**
 * @generated SignedSource<<28dc72dfef49f80e10fb2d29e1b160e0>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type GeneralDeploymentModalMountFolderQuery$variables = {
  id: string;
};
export type GeneralDeploymentModalMountFolderQuery$data = {
  readonly vfolder: {
    readonly entityId: string;
    readonly name: string;
  } | null | undefined;
};
export type GeneralDeploymentModalMountFolderQuery = {
  response: GeneralDeploymentModalMountFolderQuery$data;
  variables: GeneralDeploymentModalMountFolderQuery$variables;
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
  "name": "entityId",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "GeneralDeploymentModalMountFolderQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/)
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
    "name": "GeneralDeploymentModalMountFolderQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "vfolder",
        "plural": false,
        "selections": [
          (v2/*: any*/),
          (v3/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "e3cc6351bf1ed7c2f7fa8af889a2bc1f",
    "id": null,
    "metadata": {},
    "name": "GeneralDeploymentModalMountFolderQuery",
    "operationKind": "query",
    "text": "query GeneralDeploymentModalMountFolderQuery(\n  $id: UUID!\n) {\n  vfolder(id: $id) {\n    entityId\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "70cbfcc63fff1dbc80cd0d13873e50bd";

export default node;
