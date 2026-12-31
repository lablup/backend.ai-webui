import { ConcreteRequest, FragmentRefs } from 'relay-runtime';
export type BAIProjectBulkEditModalTestQuery$variables = Record<PropertyKey, never>;
export type BAIProjectBulkEditModalTestQuery$data = {
    readonly group_nodes: {
        readonly edges: ReadonlyArray<{
            readonly node: {
                readonly " $fragmentSpreads": FragmentRefs<"BAIProjectBulkEditModalFragment">;
            } | null | undefined;
        } | null | undefined>;
    } | null | undefined;
};
export type BAIProjectBulkEditModalTestQuery = {
    response: BAIProjectBulkEditModalTestQuery$data;
    variables: BAIProjectBulkEditModalTestQuery$variables;
};
declare const node: ConcreteRequest;
export default node;
