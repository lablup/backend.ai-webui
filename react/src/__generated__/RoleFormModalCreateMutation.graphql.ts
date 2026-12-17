/**
 * @generated SignedSource<<907199538aa591df4e1c77c7251aad95>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type RoleSource = "CUSTOM" | "SYSTEM" | "%future added value";
export type RoleState = "DELETED" | "READY" | "%future added value";
export type CreateRoleInput = {
  autoAssign?: boolean | null | undefined;
  description?: string | null | undefined;
  name: string;
  scope: RoleOwnerScope;
};
export type RoleOwnerScope = {
  domainId?: string | null | undefined;
  projectId?: string | null | undefined;
  userId?: string | null | undefined;
};
export type RoleFormModalCreateMutation$variables = {
  input: CreateRoleInput;
};
export type RoleFormModalCreateMutation$data = {
  readonly createRole: {
    readonly autoAssign: boolean;
    readonly createdAt: string;
    readonly description: string | null | undefined;
    readonly entityId: string;
    readonly id: string;
    readonly name: string;
    readonly scopeId: string;
    readonly scopeType: string;
    readonly source: RoleSource;
    readonly state: RoleState;
    readonly updatedAt: string;
  };
};
export type RoleFormModalCreateMutation = {
  response: RoleFormModalCreateMutation$data;
  variables: RoleFormModalCreateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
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
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "Role",
    "kind": "LinkedField",
    "name": "createRole",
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
        "name": "description",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "source",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "autoAssign",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "scopeType",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "scopeId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "createdAt",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "updatedAt",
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
    "name": "RoleFormModalCreateMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "RoleFormModalCreateMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "90decff92073be275c042beb032f3b82",
    "id": null,
    "metadata": {},
    "name": "RoleFormModalCreateMutation",
    "operationKind": "mutation",
    "text": "mutation RoleFormModalCreateMutation(\n  $input: CreateRoleInput!\n) {\n  createRole(input: $input) {\n    id\n    entityId\n    name\n    description\n    source\n    state\n    autoAssign\n    scopeType\n    scopeId\n    createdAt\n    updatedAt\n  }\n}\n"
  }
};
})();

(node as any).hash = "33c2954fffe7251207c8de40a636b894";

export default node;
