import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{i as n,t as r,y as i}from"./hooks-BVY2z4U5.js";import{i as a,r as o}from"./isNumber-BYzZ7mW3.js";import{n as s,t as c}from"./map-BiKmjJiP.js";import{n as ee,t as l}from"./uniq-CcbmtdgB.js";import{t as u}from"./compiler-runtime-DU4U6aph.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as f,t as p}from"./useBAIi18n-C0CS344O.js";import{n as m,t as h}from"./BAIModal-B399BvH9.js";import{n as g,t as _}from"./Form-BmAc1IoK.js";import{C as v,S as y}from"./iframe-Cn8TsomJ.js";import{n as b,t as x}from"./BAIFlex-Bj0wA43N.js";import{t as S}from"./react-relay-BQkexfz5.js";import{n as C,t as te}from"./BAISelect-BH3Dutga.js";import{n as w,t as T}from"./BAIButton-B0GWRpnu.js";import{n as E,t as D}from"./BAIListAlert-CdHJwQFa.js";import{n as O,t as k}from"./BAIProjectResourcePolicySelect-D3VKzdo_.js";import{n as A,t as j}from"./RelayResolver-BB7zflQJ.js";var M;function N(){return(N=e((()=>{M=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`gid`},{defaultValue:null,kind:`LocalArgument`,name:`props`}],t=[{alias:null,args:[{kind:`Variable`,name:`gid`,variableName:`gid`},{kind:`Variable`,name:`props`,variableName:`props`}],concreteType:`ModifyGroup`,kind:`LinkedField`,name:`modify_group`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`ok`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`msg`,storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalProjectMutation`,selections:t,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectBulkEditModalProjectMutation`,selections:t},params:{cacheID:`52e2385b86c501323b5bb2350b786b46`,id:null,metadata:{},name:`BAIProjectBulkEditModalProjectMutation`,operationKind:`mutation`,text:`mutation BAIProjectBulkEditModalProjectMutation(
  $gid: UUID!
  $props: ModifyGroupInput!
) {
  modify_group(gid: $gid, props: $props) {
    ok
    msg
  }
}
`}}})(),M.hash=`7408f98e975a0d88a6bb46051467cfcf`})))()}var P;function F(){return(F=e((()=>{P={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectBulkEditModalFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],type:`GroupNode`,abstractKey:null},P.hash=`10772c6331209f8670097b9a3249fbbd`})))()}function ne(e){return!!e.row_id}function re(e){return e.status===`rejected`}function ie(e){return{key:e.row_id,content:e.name}}var I,L,R,z,B;function V(){return(V=e((()=>{N(),F(),I=u(),v(),_(),r(),p(),b(),E(),m(),C(),O(),c(),a(),l(),L=t(),R=S(),z=d(),B=e=>{let t=(0,I.c)(53),r,a,c;t[0]===e?(r=t[1],a=t[2],c=t[3]):({selectedProjectFragments:a,onCancelAfterPartialSave:r,...c}=e,t[0]=e,t[1]=r,t[2]=a,t[3]=c);let{t:l}=f(),{message:u}=y.useApp(),{getErrorMessage:d}=i(),[p]=g.useForm(),[m,_]=(0,L.useState)(!1),v;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(v=new Set,t[4]=v):v=t[4];let b=(0,L.useRef)(v),S=n(M),C=(0,R.useFragment)(P,a),w;t[5]===l?w=t[6]:(w=l(`comp:BAIProjectBulkEditModal.UpdateMultipleProjects`),t[5]=l,t[6]=w);let T;t[7]===l?T=t[8]:(T=l(`general.button.Save`),t[7]=l,t[8]=T);let E;t[9]!==r||t[10]!==c?(E=e=>{let t=[...b.current];b.current.clear(),c.onCancel?.(e),t.length>0&&r?.(t)},t[9]=r,t[10]=c,t[11]=E):E=t[11];let O;t[12]!==p||t[13]!==d||t[14]!==u||t[15]!==S||t[16]!==C||t[17]!==c?(O=e=>{_(!0),p.validateFields().then(async t=>{let n=(await Promise.allSettled(s(o(C,ne),async e=>{let{id:n,row_id:r}=e,{modify_group:i}=await S({gid:r??``,props:{resource_policy:t.resource_policy}});if(!i?.ok)throw Error(i?.msg??``);b.current.add(n)}))).filter(re);n.length>0?ee(n.map(e=>{let{reason:t}=e;return d(t)})).forEach(e=>u.error(e)):(b.current.clear(),c.onOk?.(e))}).finally(()=>_(!1))},t[12]=p,t[13]=d,t[14]=u,t[15]=S,t[16]=C,t[17]=c,t[18]=O):O=t[18];let A;t[19]===l?A=t[20]:(A=l(`comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated`),t[19]=l,t[20]=A);let j;t[21]===C?j=t[22]:(j=s(C,ie),t[21]=C,t[22]=j);let N;t[23]!==A||t[24]!==j?(N=(0,z.jsx)(D,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:A,items:j}),t[23]=A,t[24]=j,t[25]=N):N=t[25];let F;t[26]===l?F=t[27]:(F=l(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[26]=l,t[27]=F);let B;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(B=(0,z.jsx)(te,{loading:!0,disabled:!0}),t[28]=B):B=t[28];let V;t[29]===F?V=t[30]:(V=(0,z.jsx)(g.Item,{label:F,children:B}),t[29]=F,t[30]=V);let H;t[31]===l?H=t[32]:(H=l(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[31]=l,t[32]=H);let U;t[33]===Symbol.for(`react.memo_cache_sentinel`)?(U=(0,z.jsx)(k,{}),t[33]=U):U=t[33];let W;t[34]===H?W=t[35]:(W=(0,z.jsx)(g.Item,{label:H,name:`resource_policy`,children:U}),t[34]=H,t[35]=W);let G;t[36]!==V||t[37]!==W?(G=(0,z.jsx)(L.Suspense,{fallback:V,children:W}),t[36]=V,t[37]=W,t[38]=G):G=t[38];let K;t[39]!==p||t[40]!==G?(K=(0,z.jsx)(g,{form:p,children:G}),t[39]=p,t[40]=G,t[41]=K):K=t[41];let q;t[42]!==K||t[43]!==N?(q=(0,z.jsxs)(x,{direction:`column`,align:`stretch`,gap:`md`,children:[N,K]}),t[42]=K,t[43]=N,t[44]=q):q=t[44];let J;return t[45]!==m||t[46]!==q||t[47]!==w||t[48]!==T||t[49]!==E||t[50]!==O||t[51]!==c?(J=(0,z.jsx)(h,{...c,confirmLoading:m,title:w,okText:T,onCancel:E,onOk:O,children:q}),t[45]=m,t[46]=q,t[47]=w,t[48]=T,t[49]=E,t[50]=O,t[51]=c,t[52]=J):J=t[52],J}})))()}var H;function U(){return(U=e((()=>{H=(function(){var e=[{kind:`Literal`,name:`first`,value:3},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIProjectBulkEditModalFragment`}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}]},params:{cacheID:`681bcc2fc043801367139278748459f5`,id:null,metadata:{},name:`BAIProjectBulkEditModalStoriesQuery`,operationKind:`query`,text:`query BAIProjectBulkEditModalStoriesQuery {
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
  id
  name
  row_id
}
`}}})(),H.hash=`99a682fa622f83ed529364e1a889fbda`})))()}function W(e){return e.node}var G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{U(),G=u(),A(),w(),b(),V(),K=t(),q=S(),J=d(),Y={title:`Fragments/BAIProjectBulkEditModal`,component:B,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedProjectFragments:{control:!1,description:`GraphQL fragment reference for selected projects`,table:{type:{summary:`BAIProjectBulkEditModalFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after all mutations complete successfully`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,J.jsx)(e,{})]},X=()=>{let e=(0,G.c)(6),[t,n]=(0,K.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{group_nodes:i}=(0,q.useLazyLoadQuery)(H,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(W),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==t||e[4]!==o?(s=o&&o.length>0&&(0,J.jsxs)(x,{direction:`column`,gap:`md`,children:[(0,J.jsx)(T,{onClick:()=>n(!0),children:`Open Modal`}),(0,J.jsx)(B,{selectedProjectFragments:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=t,e[4]=o,e[5]=s):s=e[5],s},Z={name:`Basic`,parameters:{docs:{description:{story:`Edit multiple projects at once.`}}},render:()=>(0,J.jsx)(j,{mockResolvers:{Query:()=>({project_resource_policies:[{id:`policy-1`,name:`default`},{id:`policy-2`,name:`premium`},{id:`policy-3`,name:`unlimited`}]}),ModifyGroup:()=>({ok:!0})},children:(0,J.jsx)(X,{})})},Q=[`Default`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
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