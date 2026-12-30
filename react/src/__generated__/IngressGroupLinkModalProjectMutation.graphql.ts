/**
 * @generated SignedSource<<5bba3488e4f63f342f0ce4951c181b1f>>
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
export type IngressGroupLinkModalProjectMutation$variables = {
  input: ProjectIngressGroupPairInput;
};
export type IngressGroupLinkModalProjectMutation$data = {
  readonly linkProjectIngressGroup: {
    readonly ingressGroupId: string;
    readonly projectId: string;
  };
};
export type IngressGroupLinkModalProjectMutation = {
  response: IngressGroupLinkModalProjectMutation$data;
  variables: IngressGroupLinkModalProjectMutation$variables;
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
    "name": "linkProjectIngressGroup",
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
    "name": "IngressGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Operation",
    "name": "IngressGroupLinkModalProjectMutation",
    "selections": (v1/*: any*/)
  },
  "params": {
    "cacheID": "8207901be88d382f798526a8704a2f90",
    "id": null,
    "metadata": {},
    "name": "IngressGroupLinkModalProjectMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupLinkModalProjectMutation(\n  $input: ProjectIngressGroupPairInput!\n) {\n  linkProjectIngressGroup(input: $input) {\n    projectId\n    ingressGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "ea9265ab02808be92d792125845a6f9a";

export default node;
