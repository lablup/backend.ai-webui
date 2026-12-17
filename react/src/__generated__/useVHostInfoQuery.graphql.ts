/**
 * @generated SignedSource<<918fd876cc34f2315813d843741fad66>>
 * @lightSyntaxTransform
 * @nogrep
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
export type useVHostInfoQuery$variables = Record<PropertyKey, never>;
export type useVHostInfoQuery$data = {
  readonly myStorageVolumePermissions: ReadonlyArray<{
    readonly name: string;
    readonly storageVolumeId: string;
  }>;
};
export type useVHostInfoQuery = {
  response: useVHostInfoQuery$data;
  variables: useVHostInfoQuery$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "alias": null,
    "args": null,
    "concreteType": "MyStorageVolumePermission",
    "kind": "LinkedField",
    "name": "myStorageVolumePermissions",
    "plural": true,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "storageVolumeId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "name",
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": [],
    "kind": "Fragment",
    "metadata": null,
    "name": "useVHostInfoQuery",
    "selections": (v0/*: any*/),
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": [],
    "kind": "Operation",
    "name": "useVHostInfoQuery",
    "selections": (v0/*: any*/)
  },
  "params": {
    "cacheID": "122feb5777ab6806f8a835dd20df3a0d",
    "id": null,
    "metadata": {},
    "name": "useVHostInfoQuery",
    "operationKind": "query",
    "text": "query useVHostInfoQuery {\n  myStorageVolumePermissions {\n    storageVolumeId\n    name\n  }\n}\n"
  }
};
})();

(node as any).hash = "a972945e7b818afae14ea8bd2bee9ad6";

export default node;
