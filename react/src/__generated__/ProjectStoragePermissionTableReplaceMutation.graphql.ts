/**
 * @generated SignedSource<<9844166df72c41e7103317c783d610fa>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ReplaceStorageGroupAssignmentsInput = {
  items: ReadonlyArray<StorageGroupAssignmentInput>;
};
export type StorageGroupAssignmentInput = {
  storageGroupId: string;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
};
export type ProjectStoragePermissionTableReplaceMutation$variables = {
  input: ReplaceStorageGroupAssignmentsInput;
  projectId: string;
};
export type ProjectStoragePermissionTableReplaceMutation$data = {
  readonly replaceProjectStorageGroupAssignments: ReadonlyArray<{
    readonly storageGroupId: string;
  }>;
};
export type ProjectStoragePermissionTableReplaceMutation = {
  response: ProjectStoragePermissionTableReplaceMutation$data;
  variables: ProjectStoragePermissionTableReplaceMutation$variables;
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
  "name": "projectId"
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      },
      {
        "kind": "Variable",
        "name": "projectId",
        "variableName": "projectId"
      }
    ],
    "concreteType": "ProjectStorageGroupAssignment",
    "kind": "LinkedField",
    "name": "replaceProjectStorageGroupAssignments",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "storageGroupId",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [
      (v0/*: any*/),
      (v1/*: any*/)
    ],
    "kind": "Fragment",
    "metadata": null,
    "name": "ProjectStoragePermissionTableReplaceMutation",
    "selections": (v2/*: any*/),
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
    "name": "ProjectStoragePermissionTableReplaceMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "92c066e225aaf24ad8ab266b037b541b",
    "id": null,
    "metadata": {},
    "name": "ProjectStoragePermissionTableReplaceMutation",
    "operationKind": "mutation",
    "text": "mutation ProjectStoragePermissionTableReplaceMutation(\n  $projectId: UUID!\n  $input: ReplaceStorageGroupAssignmentsInput!\n) {\n  replaceProjectStorageGroupAssignments(projectId: $projectId, input: $input) {\n    storageGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "fc7e5567ab1e08b32446ce871b7d18d9";

export default node;
