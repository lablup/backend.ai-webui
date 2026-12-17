/**
 * @generated SignedSource<<5fb4dfad98b76d676d861c2ccc00e88f>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type DeploymentAddRevisionModalMountFoldersQuery$variables = {
  id: string;
};
export type DeploymentAddRevisionModalMountFoldersQuery$data = {
  readonly vfolder: {
    readonly entityId: string;
    readonly name: string;
  } | null | undefined;
};
export type DeploymentAddRevisionModalMountFoldersQuery = {
  response: DeploymentAddRevisionModalMountFoldersQuery$data;
  variables: DeploymentAddRevisionModalMountFoldersQuery$variables;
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
    "name": "DeploymentAddRevisionModalMountFoldersQuery",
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
    "name": "DeploymentAddRevisionModalMountFoldersQuery",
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
    "cacheID": "42a5ef3ab1b42971b5d4304e89aebc53",
    "id": null,
    "metadata": {},
    "name": "DeploymentAddRevisionModalMountFoldersQuery",
    "operationKind": "query",
    "text": "query DeploymentAddRevisionModalMountFoldersQuery(\n  $id: UUID!\n) {\n  vfolder(id: $id) {\n    entityId\n    name\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "1e43a1d32b034d2376328d9a645c281a";

export default node;
