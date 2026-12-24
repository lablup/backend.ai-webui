import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./compact-C9OPbfhP.js";import{i,t as a,y as o}from"./hooks-C5XjgnwJ.js";import{n as s,t as c}from"./map-BiKmjJiP.js";import{n as l,t as u}from"./uniq-CcbmtdgB.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as f}from"./jsx-runtime-MKhVqBIO.js";import{n as p,t as m}from"./useBAIi18n-BCcJ8aG2.js";import{n as h,t as g}from"./BAIModal-Ba_UC3es.js";import{n as _,t as v}from"./Form-3BCrWGa8.js";import{C as y,S as ee}from"./iframe-DPmsQolV.js";import{n as b,t as x}from"./BAIFlex-Bj0wA43N.js";import{t as S}from"./react-relay-BQkexfz5.js";import{n as C,t as w}from"./BAISelect-CatYRbnF.js";import{n as T,t as E}from"./BAIButton--MCULe5-.js";import{n as D,t as O}from"./BAIListAlert-B7kndGc3.js";import{n as k,t as te}from"./BAIProjectResourcePolicySelect-DVL8mU_q.js";import{n as A,t as j}from"./RelayResolver-BB7zflQJ.js";var M;function N(){return(N=e((()=>{M=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`gid`},{defaultValue:null,kind:`LocalArgument`,name:`props`}],t=[{alias:null,args:[{kind:`Variable`,name:`gid`,variableName:`gid`},{kind:`Variable`,name:`props`,variableName:`props`}],concreteType:`ModifyGroup`,kind:`LinkedField`,name:`modify_group`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`ok`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`msg`,storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalProjectMutation`,selections:t,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectBulkEditModalProjectMutation`,selections:t},params:{cacheID:`52e2385b86c501323b5bb2350b786b46`,id:null,metadata:{},name:`BAIProjectBulkEditModalProjectMutation`,operationKind:`mutation`,text:`mutation BAIProjectBulkEditModalProjectMutation(
  $gid: UUID!
  $props: ModifyGroupInput!
) {
  modify_group(gid: $gid, props: $props) {
    ok
    msg
  }
}
`}}})(),M.hash=`7408f98e975a0d88a6bb46051467cfcf`})))()}var P;function F(){return(F=e((()=>{P={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectBulkEditModalFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],type:`GroupNode`,abstractKey:null},P.hash=`317d7350cbe767a8531fc765f9efe84b`})))()}function ne(e){return e.row_id}function re(e){return e.status===`rejected`}function ie(e){return{key:e.row_id,content:e.name}}var I,L,R,z,B;function V(){return(V=e((()=>{N(),F(),I=d(),y(),v(),a(),m(),b(),D(),h(),C(),k(),c(),n(),u(),L=t(),R=S(),z=f(),B=e=>{let t=(0,I.c)(47),n,a;t[0]===e?(n=t[1],a=t[2]):({selectedProjectFragments:n,...a}=e,t[0]=e,t[1]=n,t[2]=a);let{t:c}=p(),{message:u}=ee.useApp(),{getErrorMessage:d}=o(),[f]=_.useForm(),[m,h]=(0,L.useState)(!1),v=i(M),y=(0,R.useFragment)(P,n),b;t[3]===c?b=t[4]:(b=c(`comp:BAIProjectBulkEditModal.UpdateMultipleProjects`),t[3]=c,t[4]=b);let S;t[5]===c?S=t[6]:(S=c(`general.button.Save`),t[5]=c,t[6]=S);let C;t[7]!==f||t[8]!==d||t[9]!==u||t[10]!==v||t[11]!==y||t[12]!==a?(C=e=>{h(!0),f.validateFields().then(async t=>{let n=(await Promise.allSettled(s(r(s(y,ne)),async e=>{let{modify_group:n}=await v({gid:e,props:{resource_policy:t.resource_policy}});if(!n?.ok)throw Error(n?.msg??``)}))).filter(re);n.length>0?l(n.map(e=>{let{reason:t}=e;return d(t)})).forEach(e=>u.error(e)):a.onOk?.(e)}).finally(()=>h(!1))},t[7]=f,t[8]=d,t[9]=u,t[10]=v,t[11]=y,t[12]=a,t[13]=C):C=t[13];let T;t[14]===c?T=t[15]:(T=c(`comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated`),t[14]=c,t[15]=T);let E;t[16]===y?E=t[17]:(E=s(y,ie),t[16]=y,t[17]=E);let D;t[18]!==T||t[19]!==E?(D=(0,z.jsx)(O,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:T,items:E}),t[18]=T,t[19]=E,t[20]=D):D=t[20];let k;t[21]===c?k=t[22]:(k=c(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[21]=c,t[22]=k);let A;t[23]===Symbol.for(`react.memo_cache_sentinel`)?(A=(0,z.jsx)(w,{loading:!0,disabled:!0}),t[23]=A):A=t[23];let j;t[24]===k?j=t[25]:(j=(0,z.jsx)(_.Item,{label:k,children:A}),t[24]=k,t[25]=j);let N;t[26]===c?N=t[27]:(N=c(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[26]=c,t[27]=N);let F;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(F=(0,z.jsx)(te,{}),t[28]=F):F=t[28];let B;t[29]===N?B=t[30]:(B=(0,z.jsx)(_.Item,{label:N,name:`resource_policy`,children:F}),t[29]=N,t[30]=B);let V;t[31]!==B||t[32]!==j?(V=(0,z.jsx)(L.Suspense,{fallback:j,children:B}),t[31]=B,t[32]=j,t[33]=V):V=t[33];let H;t[34]!==f||t[35]!==V?(H=(0,z.jsx)(_,{form:f,children:V}),t[34]=f,t[35]=V,t[36]=H):H=t[36];let U;t[37]!==H||t[38]!==D?(U=(0,z.jsxs)(x,{direction:`column`,align:`stretch`,gap:`md`,children:[D,H]}),t[37]=H,t[38]=D,t[39]=U):U=t[39];let W;return t[40]!==m||t[41]!==b||t[42]!==U||t[43]!==S||t[44]!==C||t[45]!==a?(W=(0,z.jsx)(g,{...a,confirmLoading:m,title:b,okText:S,onOk:C,children:U}),t[40]=m,t[41]=b,t[42]=U,t[43]=S,t[44]=C,t[45]=a,t[46]=W):W=t[46],W}})))()}var H;function U(){return(U=e((()=>{H=(function(){var e=[{kind:`Literal`,name:`first`,value:3},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIProjectBulkEditModalFragment`}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}]},params:{cacheID:`e95e83787e4e85b2c9d30b1fe5e4d330`,id:null,metadata:{},name:`BAIProjectBulkEditModalStoriesQuery`,operationKind:`query`,text:`query BAIProjectBulkEditModalStoriesQuery {
  group_nodes(offset: 0, first: 3) {
    edges {
      node {
        ...BAIProjectBulkEditModalFragment
        id
      }
    }
  }
}

fragment BAIProjectBulkEditModalFragment on GroupNode {
  name
  row_id
}
`}}})(),H.hash=`99a682fa622f83ed529364e1a889fbda`})))()}function W(e){return e.node}var G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{U(),G=d(),A(),T(),b(),V(),K=t(),q=S(),J=f(),Y={title:`Fragments/BAIProjectBulkEditModal`,component:B,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIProjectBulkEditModal** is a modal for bulk editing multiple project settings with GraphQL mutation integration.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`selectedProjectFragments\` | \`BAIProjectBulkEditModalFragment$key\` | - | GraphQL fragment reference for selected projects (required) |
| \`onOk\` | \`(e: React.MouseEvent) => void\` | - | Called after all mutations complete successfully |
| \`onCancel\` | \`(e: React.MouseEvent) => void\` | - | Called when modal is cancelled |

## Features
- **Project List**: Shows all selected projects in an info alert
- **Resource Policy Selection**: Form field for changing project resource policy
- **Parallel Mutations**: Executes mutations for all projects simultaneously using Promise.all
- **Loading State**: Shows loading spinner in select field while data loads (Suspense)
- **Confirm Loading**: Save button shows loading state during mutation execution
- **Auto Cleanup**: Wrap in \`BAIUnmountAfterClose\` to unmount the component when closed

For other props, refer to [BAIModal](/?path=/docs/modal-baimodal--docs).

## Storybook
Mutation is mocked and will execute successfully, closing the modal on completion.
        `}}},argTypes:{selectedProjectFragments:{control:!1,description:`GraphQL fragment reference for selected projects`,table:{type:{summary:`BAIProjectBulkEditModalFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after all mutations complete successfully`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,J.jsx)(e,{})]},X=()=>{let e=(0,G.c)(6),[t,n]=(0,K.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{group_nodes:i}=(0,q.useLazyLoadQuery)(H,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(W),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==t||e[4]!==o?(s=o&&o.length>0&&(0,J.jsxs)(x,{direction:`column`,gap:`md`,children:[(0,J.jsx)(E,{onClick:()=>n(!0),children:`Open Modal`}),(0,J.jsx)(B,{selectedProjectFragments:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=t,e[4]=o,e[5]=s):s=e[5],s},Z={name:`Basic`,parameters:{docs:{description:{story:`Edit multiple projects at once.`}}},render:()=>(0,J.jsx)(j,{mockResolvers:{Query:()=>({project_resource_policies:[{id:`policy-1`,name:`default`},{id:`policy-2`,name:`premium`},{id:`policy-3`,name:`unlimited`}]}),ModifyGroup:()=>({ok:!0})},children:(0,J.jsx)(X,{})})},Q=[`Default`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Edit multiple projects at once.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => ({
      project_resource_policies: [{
        id: 'policy-1',
        name: 'default'
      }, {
        id: 'policy-2',
        name: 'premium'
      }, {
        id: 'policy-3',
        name: 'unlimited'
      }]
    }),
    ModifyGroup: () => ({
      ok: true
    })
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`Bulk edit multiple projects`,...Z.parameters?.docs?.description}}}})))()}$();export{Z as Default,Q as __namedExportsOrder,Y as default};