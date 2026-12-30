/**
 * @generated SignedSource<<5833373b4121bc1533286af2f129b489>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type ProjectIngressGatewayGroupPairInput = {
  ingressGatewayGroupId: string;
  projectId: string;
};
export type IngressGroupProjectListUnlinkMutation$variables = {
  input: ProjectIngressGatewayGroupPairInput;
};
export type IngressGroupProjectListUnlinkMutation$data = {
  readonly unlinkProjectIngressGatewayGroup: {
    readonly ingressGatewayGroupId: string;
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
    "concreteType": "ProjectIngressGatewayGroup",
    "kind": "LinkedField",
    "name": "unlinkProjectIngressGatewayGroup",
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
        "name": "ingressGatewayGroupId",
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
    "cacheID": "7683f073e3fb8e6c82867b2006436aff",
    "id": null,
    "metadata": {},
    "name": "IngressGroupProjectListUnlinkMutation",
    "operationKind": "mutation",
    "text": "mutation IngressGroupProjectListUnlinkMutation(\n  $input: ProjectIngressGatewayGroupPairInput!\n) {\n  unlinkProjectIngressGatewayGroup(input: $input) {\n    projectId\n    ingressGatewayGroupId\n  }\n}\n"
  }
};
})();

(node as any).hash = "c4c2ab3b718bf3dc44ea00b9c6732fef";

export default node;
