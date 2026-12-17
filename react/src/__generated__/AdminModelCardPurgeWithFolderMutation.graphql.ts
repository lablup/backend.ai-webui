/**
 * @generated SignedSource<<737655e9ab4ff327807c0925a360c311>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type VFolderDesiredState = "PURGED" | "%future added value";
export type VFolderState = "CREATING" | "DELETED" | "FAILED" | "PURGING" | "READY" | "%future added value";
export type PurgeVFolderInput = {
  cascadeModelCard?: boolean | null | undefined;
  force?: boolean | null | undefined;
};
export type AdminModelCardPurgeWithFolderMutation$variables = {
  input?: PurgeVFolderInput | null | undefined;
  vfolderId: string;
};
export type AdminModelCardPurgeWithFolderMutation$data = {
  readonly purgeVFolder: {
    readonly desiredState: VFolderDesiredState | null | undefined;
    readonly entityId: string;
    readonly state: VFolderState;
  };
};
export type AdminModelCardPurgeWithFolderMutation = {
  response: AdminModelCardPurgeWithFolderMutation$data;
  variables: AdminModelCardPurgeWithFolderMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "input"
},
v1 = {
  "defaultValue": null,
  "kind": "LocalArgument",
  "name": "vfolderId"
},
v2 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "vfolderId"
  },
  {
    "kind": "Variable",
    "name": "input",
    "variableName": "input"
  }
],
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
  "name": "state",
  "storageKey": null
},
v5 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "desiredState",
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
    "name": "AdminModelCardPurgeWithFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "purgeVFolder",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/)
        ],
        "storageKey": null
      }
    ],
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [
      (v1/*: any*/),
      (v0/*: any*/)
    ],
    "kind": "Operation",
    "name": "AdminModelCardPurgeWithFolderMutation",
    "selections": [
      {
        "alias": null,
        "args": (v2/*: any*/),
        "concreteType": "VFolder",
        "kind": "LinkedField",
        "name": "purgeVFolder",
        "plural": false,
        "selections": [
          (v3/*: any*/),
          (v4/*: any*/),
          (v5/*: any*/),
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
    "cacheID": "075f4a06891e2f6804775eeb46ae7f7e",
    "id": null,
    "metadata": {},
    "name": "AdminModelCardPurgeWithFolderMutation",
    "operationKind": "mutation",
    "text": "mutation AdminModelCardPurgeWithFolderMutation(\n  $vfolderId: UUID!\n  $input: PurgeVFolderInput\n) {\n  purgeVFolder(id: $vfolderId, input: $input) {\n    entityId\n    state\n    desiredState\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "796c040c38019230e05f203a753f2cf5";

export default node;
