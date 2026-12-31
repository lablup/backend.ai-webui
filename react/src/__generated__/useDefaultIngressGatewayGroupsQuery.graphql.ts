/**
 * @generated SignedSource<<8832d8bf4cae44d46182fe9633ec28c8>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type IngressGatewayGroupNetwork = "EXTERNAL" | "INTERNAL" | "%future added value";
export type IngressGatewayGroupPurpose = "AUTHENTICATED" | "PUBLIC" | "%future added value";
export type useDefaultIngressGatewayGroupsQuery$variables = {
  projectId: string;
};
export type useDefaultIngressGatewayGroupsQuery$data = {
  readonly project: {
    readonly authenticated: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly httpsPorts: ReadonlyArray<number>;
        readonly id: string;
        readonly name: string;
        readonly network: IngressGatewayGroupNetwork;
        readonly purpose: IngressGatewayGroupPurpose;
        readonly wildcardDomain: string | null | undefined;
      }>;
    };
    readonly defaultAuthenticated: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly httpsPorts: ReadonlyArray<number>;
        readonly id: string;
        readonly name: string;
        readonly network: IngressGatewayGroupNetwork;
        readonly purpose: IngressGatewayGroupPurpose;
        readonly wildcardDomain: string | null | undefined;
      }>;
    };
    readonly defaultPublic: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly httpsPorts: ReadonlyArray<number>;
        readonly id: string;
        readonly name: string;
        readonly network: IngressGatewayGroupNetwork;
        readonly purpose: IngressGatewayGroupPurpose;
        readonly wildcardDomain: string | null | undefined;
      }>;
    };
    readonly public: {
      readonly items: ReadonlyArray<{
        readonly entityId: string;
        readonly httpsPorts: ReadonlyArray<number>;
        readonly id: string;
        readonly name: string;
        readonly network: IngressGatewayGroupNetwork;
        readonly purpose: IngressGatewayGroupPurpose;
        readonly wildcardDomain: string | null | undefined;
      }>;
    };
  } | null | undefined;
};
export type useDefaultIngressGatewayGroupsQuery = {
  response: useDefaultIngressGatewayGroupsQuery$data;
  variables: useDefaultIngressGatewayGroupsQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "projectId"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "id",
    "variableName": "projectId"
  }
],
v2 = {
  "equals": "AUTHENTICATED"
},
v3 = {
  "kind": "Literal",
  "name": "limit",
  "value": 1
},
v4 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v5 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "IngressGatewayGroup",
    "kind": "LinkedField",
    "name": "items",
    "plural": true,
    "selections": [
      (v4/*: any*/),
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
        "name": "purpose",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "network",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "wildcardDomain",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "httpsPorts",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
],
v6 = {
  "alias": "defaultAuthenticated",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isDefault": true,
        "purpose": (v2/*: any*/)
      }
    },
    (v3/*: any*/)
  ],
  "concreteType": "IngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "usableIngressGatewayGroups",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "usableIngressGatewayGroups(filter:{\"isDefault\":true,\"purpose\":{\"equals\":\"AUTHENTICATED\"}},limit:1)"
},
v7 = {
  "kind": "Literal",
  "name": "orderBy",
  "value": [
    {
      "name": "ASC"
    }
  ]
},
v8 = {
  "alias": "authenticated",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "purpose": (v2/*: any*/)
      }
    },
    (v3/*: any*/),
    (v7/*: any*/)
  ],
  "concreteType": "IngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "usableIngressGatewayGroups",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "usableIngressGatewayGroups(filter:{\"purpose\":{\"equals\":\"AUTHENTICATED\"}},limit:1,orderBy:[{\"name\":\"ASC\"}])"
},
v9 = {
  "equals": "PUBLIC"
},
v10 = {
  "alias": "defaultPublic",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "isDefault": true,
        "purpose": (v9/*: any*/)
      }
    },
    (v3/*: any*/)
  ],
  "concreteType": "IngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "usableIngressGatewayGroups",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "usableIngressGatewayGroups(filter:{\"isDefault\":true,\"purpose\":{\"equals\":\"PUBLIC\"}},limit:1)"
},
v11 = {
  "alias": "public",
  "args": [
    {
      "kind": "Literal",
      "name": "filter",
      "value": {
        "purpose": (v9/*: any*/)
      }
    },
    (v3/*: any*/),
    (v7/*: any*/)
  ],
  "concreteType": "IngressGatewayGroupPage",
  "kind": "LinkedField",
  "name": "usableIngressGatewayGroups",
  "plural": false,
  "selections": (v5/*: any*/),
  "storageKey": "usableIngressGatewayGroups(filter:{\"purpose\":{\"equals\":\"PUBLIC\"}},limit:1,orderBy:[{\"name\":\"ASC\"}])"
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*: any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "useDefaultIngressGatewayGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          (v8/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/)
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
    "name": "useDefaultIngressGatewayGroupsQuery",
    "selections": [
      {
        "alias": null,
        "args": (v1/*: any*/),
        "concreteType": "Project",
        "kind": "LinkedField",
        "name": "project",
        "plural": false,
        "selections": [
          (v6/*: any*/),
          (v8/*: any*/),
          (v10/*: any*/),
          (v11/*: any*/),
          (v4/*: any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "4a72197684908d02548229e165edd53d",
    "id": null,
    "metadata": {},
    "name": "useDefaultIngressGatewayGroupsQuery",
    "operationKind": "query",
    "text": "query useDefaultIngressGatewayGroupsQuery(\n  $projectId: UUID!\n) {\n  project(id: $projectId) {\n    defaultAuthenticated: usableIngressGatewayGroups(filter: {purpose: {equals: AUTHENTICATED}, isDefault: true}, limit: 1) {\n      items {\n        id\n        entityId\n        name\n        purpose\n        network\n        wildcardDomain\n        httpsPorts\n      }\n    }\n    authenticated: usableIngressGatewayGroups(filter: {purpose: {equals: AUTHENTICATED}}, orderBy: [{name: ASC}], limit: 1) {\n      items {\n        id\n        entityId\n        name\n        purpose\n        network\n        wildcardDomain\n        httpsPorts\n      }\n    }\n    defaultPublic: usableIngressGatewayGroups(filter: {purpose: {equals: PUBLIC}, isDefault: true}, limit: 1) {\n      items {\n        id\n        entityId\n        name\n        purpose\n        network\n        wildcardDomain\n        httpsPorts\n      }\n    }\n    public: usableIngressGatewayGroups(filter: {purpose: {equals: PUBLIC}}, orderBy: [{name: ASC}], limit: 1) {\n      items {\n        id\n        entityId\n        name\n        purpose\n        network\n        wildcardDomain\n        httpsPorts\n      }\n    }\n    id\n  }\n}\n"
  }
};
})();

(node as any).hash = "9972748674075be04c0830f1c74489fb";

export default node;
