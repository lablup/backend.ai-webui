/**
 * @generated SignedSource<<46856f593f5bff25277f2b9dc336e37e>>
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
export type DomainStoragePermissionTableReplaceMutation$variables = {
  domainId: string;
  input: ReplaceStorageGroupAssignmentsInput;
};
export type DomainStoragePermissionTableReplaceMutation$data = {
  readonly replaceDomainStorageGroupAssignments: ReadonlyArray<{
    readonly storageGroupId: string;
  }>;
};
export type DomainStoragePermissionTableReplaceMutation = {
  response: DomainStoragePermissionTableReplaceMutation$data;
  variables: DomainStoragePermissionTableReplaceMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "domainId"
  },
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "domainId",
        "variableName": "domainId"
      },
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "DomainStorageGroupAssignment",
    "kind": "LinkedField",
    "name": "replaceDomainStorageGroupAssignments",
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
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "DomainStoragePermissionTableReplaceMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "DomainStoragePermissionTableReplaceMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "ac41e1bd3aae2ca6d8954c8871fd400f",
    "id": null,
    "metadata": {},
    "name": "DomainStoragePermissionTableReplaceMutation",
    "operationKind": "mutation",
    "text": "mutation DomainStoragePermissionTableReplaceMutation(\n  $domainId: UUID!\n  $input: ReplaceStorageGroupAssignmentsInput!\n) {\n  replaceDomainStorageGroupAssignments(domainId: $domainId, input: $input) {\n    storageGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "c67317ad139fdd0e613a3d62da16589d";

export default node;
