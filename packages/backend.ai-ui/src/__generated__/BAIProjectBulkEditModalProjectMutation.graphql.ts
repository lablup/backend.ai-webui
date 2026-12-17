/**
 * @generated SignedSource<<e22af9a2d795a95ff4c5af64acfef72d>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type PartialBulkUpdateProjectInput = {
  items: ReadonlyArray<PartialBulkUpdateProjectItemInput>;
};
export type PartialBulkUpdateProjectItemInput = {
  id: string;
  input: UpdateProjectInput;
};
export type UpdateProjectInput = {
  description?: string | null | undefined;
  integrationName?: string | null | undefined;
  name?: string | null | undefined;
  resourcePolicyId?: string | null | undefined;
  sessionProfileId?: string | null | undefined;
  storagePolicyId?: string | null | undefined;
  storageProfileId?: string | null | undefined;
};
export type BAIProjectBulkEditModalProjectMutation$variables = {
  input: PartialBulkUpdateProjectInput;
};
export type BAIProjectBulkEditModalProjectMutation$data = {
  readonly partialBulkUpdateProject: {
    readonly failed: ReadonlyArray<{
      readonly id: string;
      readonly message: string;
    }>;
    readonly successes: ReadonlyArray<{
      readonly id: string;
      readonly resourcePolicyId: string | null | undefined;
    }>;
  };
};
export type BAIProjectBulkEditModalProjectMutation = {
  response: BAIProjectBulkEditModalProjectMutation$data;
  variables: BAIProjectBulkEditModalProjectMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "PartialBulkProjectPayload",
    "kind": "LinkedField",
    "name": "partialBulkUpdateProject",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "successes",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "resourcePolicyId",
            "storageKey": null
          }
        ],
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "PartialBulkFailure",
        "kind": "LinkedField",
        "name": "failed",
        "plural": true,
        "selections": [
          (v1/*: any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "message",
            "storageKey": null
          }
        ],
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
    "name": "BAIProjectBulkEditModalProjectMutation",
    "selections": (v2/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "BAIProjectBulkEditModalProjectMutation",
    "selections": (v2/*: any*/)
  },
  "params": {
    "cacheID": "dbb25e6519bb11ee5aef2e869affdfc1",
    "id": null,
    "metadata": {},
    "name": "BAIProjectBulkEditModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation BAIProjectBulkEditModalProjectMutation(\n  $input: PartialBulkUpdateProjectInput!\n) {\n  partialBulkUpdateProject(input: $input) {\n    successes {\n      id\n      resourcePolicyId\n    }\n    failed {\n      id\n      message\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a2ad33d046096b4e0922349f4102c676";

export default node;
