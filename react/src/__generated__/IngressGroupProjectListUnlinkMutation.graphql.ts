/**
 * @generated SignedSource<<a596cb03b7db7f1cfde814989086e40c>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectIngressGroupPairInput = {
  ingressGroupId: string;
  projectId: string;
};
export type IngressGroupProjectListUnlinkMutation$variables = {
  input: ProjectIngressGroupPairInput;
};
export type IngressGroupProjectListUnlinkMutation$data = {
  readonly unlinkProjectIngressGroup: {
    readonly ingressGroupId: string;
    readonly projectId: string;
  };
};
export type IngressGroupProjectListUnlinkMutation = {
  response: IngressGroupProjectListUnlinkMutation$data;
  variables: IngressGroupProjectListUnlinkMutation$variables;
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
    "concreteType": "ProjectIngressGroup",
    "kind": "LinkedField",
    "name": "unlinkProjectIngressGroup",
    "plural": false,
    "selections": [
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
        "name": "ingressGroupId",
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
    "name": "IngressGroupProjectListUnlinkMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupProjectListUnlinkMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "e202bdac48d0b1726ae5a7cdea034e75",
    "id": null,
    "metadata": {},
    "name": "IngressGroupProjectListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupProjectListUnlinkMutation(\n  $input: ProjectIngressGroupPairInput!\n) {\n  unlinkProjectIngressGroup(input: $input) {\n    projectId\n    ingressGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "2a8867bb928d99a3b45ac5f73d4ac05a";

export default node;
