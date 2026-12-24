import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./compact-C9OPbfhP.js";import{i,t as a}from"./hooks-H8_M92Yq.js";import{n as o,t as s}from"./map-BiKmjJiP.js";import{t as c}from"./compiler-runtime-DU4U6aph.js";import{t as l}from"./jsx-runtime-MKhVqBIO.js";import{n as u,t as d}from"./useBAIi18n-C0CS344O.js";import{n as f,t as p}from"./BAIModal-Bki1bwlR.js";import{n as m,t as h}from"./Form-kjs-6ke3.js";import{n as g,t as _}from"./BAIFlex-Bj0wA43N.js";import{t as v}from"./react-relay-BQkexfz5.js";import{n as y,t as b}from"./BAISelect-BBoaGXcW.js";import{n as x,t as S}from"./BAIButton-DUteR0cP.js";import{n as C,t as w}from"./BAIListAlert-BbJd9VfJ.js";import{n as T,t as E}from"./BAIProjectResourcePolicySelect-D-dORfwm.js";import{n as D,t as O}from"./RelayResolver-BB7zflQJ.js";var k;function A(){return(A=e((()=>{k=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`gid`},{defaultValue:null,kind:`LocalArgument`,name:`props`}],t=[{alias:null,args:[{kind:`Variable`,name:`gid`,variableName:`gid`},{kind:`Variable`,name:`props`,variableName:`props`}],concreteType:`ModifyGroup`,kind:`LinkedField`,name:`modify_group`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`ok`,storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalProjectMutation`,selections:t,type:`Mutation`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIProjectBulkEditModalProjectMutation`,selections:t},params:{cacheID:`f40c80d0c744c4c03a07bd9c64c6cb58`,id:null,metadata:{},name:`BAIProjectBulkEditModalProjectMutation`,operationKind:`mutation`,text:`mutation BAIProjectBulkEditModalProjectMutation(
  $gid: UUID!
  $props: ModifyGroupInput!
) {
  modify_group(gid: $gid, props: $props) {
    ok
  }
}
`}}})(),k.hash=`7a741d4d92325e5c4775978312f23e3d`})))()}var j;function M(){return(M=e((()=>{j={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIProjectBulkEditModalFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null}],type:`GroupNode`,abstractKey:null},j.hash=`317d7350cbe767a8531fc765f9efe84b`})))()}function N(e){return e.row_id}function P(e){return{key:e.row_id,content:e.name}}var F,I,L,R,z;function B(){return(B=e((()=>{A(),M(),F=c(),h(),a(),d(),g(),C(),f(),y(),T(),s(),n(),I=t(),L=v(),R=l(),z=e=>{let t=(0,F.c)(45),n,a;t[0]===e?(n=t[1],a=t[2]):({selectedProjectFragments:n,...a}=e,t[0]=e,t[1]=n,t[2]=a);let{t:s}=u(),[c]=m.useForm(),[l,d]=(0,I.useState)(!1),f=i(k),h=(0,L.useFragment)(j,n),g;t[3]===s?g=t[4]:(g=s(`comp:BAIProjectBulkEditModal.UpdateMultipleProjects`),t[3]=s,t[4]=g);let v;t[5]===s?v=t[6]:(v=s(`general.button.Save`),t[5]=s,t[6]=v);let y;t[7]!==c||t[8]!==f||t[9]!==h||t[10]!==a?(y=e=>{d(!0),c.validateFields().then(t=>{let n=o(r(o(h,N)),e=>f({gid:e,props:{resource_policy:t.resource_policy}}));return Promise.all(n).then(()=>a.onOk?.(e))}).finally(()=>d(!1))},t[7]=c,t[8]=f,t[9]=h,t[10]=a,t[11]=y):y=t[11];let x;t[12]===s?x=t[13]:(x=s(`comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated`),t[12]=s,t[13]=x);let S;t[14]===h?S=t[15]:(S=o(h,P),t[14]=h,t[15]=S);let C;t[16]!==x||t[17]!==S?(C=(0,R.jsx)(w,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:x,items:S}),t[16]=x,t[17]=S,t[18]=C):C=t[18];let T;t[19]===s?T=t[20]:(T=s(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[19]=s,t[20]=T);let D;t[21]===Symbol.for(`react.memo_cache_sentinel`)?(D=(0,R.jsx)(b,{loading:!0,disabled:!0}),t[21]=D):D=t[21];let O;t[22]===T?O=t[23]:(O=(0,R.jsx)(m.Item,{label:T,children:D}),t[22]=T,t[23]=O);let A;t[24]===s?A=t[25]:(A=s(`comp:BAIProjectBulkEditModal.ProjectResourcePolicy`),t[24]=s,t[25]=A);let M;t[26]===Symbol.for(`react.memo_cache_sentinel`)?(M=(0,R.jsx)(E,{}),t[26]=M):M=t[26];let z;t[27]===A?z=t[28]:(z=(0,R.jsx)(m.Item,{label:A,name:`resource_policy`,children:M}),t[27]=A,t[28]=z);let B;t[29]!==z||t[30]!==O?(B=(0,R.jsx)(I.Suspense,{fallback:O,children:z}),t[29]=z,t[30]=O,t[31]=B):B=t[31];let V;t[32]!==c||t[33]!==B?(V=(0,R.jsx)(m,{form:c,children:B}),t[32]=c,t[33]=B,t[34]=V):V=t[34];let H;t[35]!==V||t[36]!==C?(H=(0,R.jsxs)(_,{direction:`column`,align:`stretch`,gap:`md`,children:[C,V]}),t[35]=V,t[36]=C,t[37]=H):H=t[37];let U;return t[38]!==l||t[39]!==g||t[40]!==H||t[41]!==v||t[42]!==y||t[43]!==a?(U=(0,R.jsx)(p,{...a,confirmLoading:l,title:g,okText:v,onOk:y,children:H}),t[38]=l,t[39]=g,t[40]=H,t[41]=v,t[42]=y,t[43]=a,t[44]=U):U=t[44],U}})))()}var V;function H(){return(H=e((()=>{V=(function(){var e=[{kind:`Literal`,name:`first`,value:3},{kind:`Literal`,name:`offset`,value:0}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIProjectBulkEditModalFragment`}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIProjectBulkEditModalStoriesQuery`,selections:[{alias:null,args:e,concreteType:`GroupConnection`,kind:`LinkedField`,name:`group_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`GroupEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`GroupNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`group_nodes(first:3,offset:0)`}]},params:{cacheID:`e95e83787e4e85b2c9d30b1fe5e4d330`,id:null,metadata:{},name:`BAIProjectBulkEditModalStoriesQuery`,operationKind:`query`,text:`query BAIProjectBulkEditModalStoriesQuery {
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
`}}})(),V.hash=`99a682fa622f83ed529364e1a889fbda`})))()}function U(e){return e.node}var W,G,K,q,J,Y,X,Z;function Q(){return(Q=e((()=>{H(),W=c(),D(),x(),g(),B(),G=t(),K=v(),q=l(),J={title:`Fragments/BAIProjectBulkEditModal`,component:z,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{selectedProjectFragments:{control:!1,description:`GraphQL fragment reference for selected projects`,table:{type:{summary:`BAIProjectBulkEditModalFragment$key`}}},open:{control:!1,description:`Whether the modal is visible (managed by parent component)`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onOk:{control:!1,description:`Called after all mutations complete successfully`,table:{type:{summary:`(e: React.MouseEvent) => void`}}},onCancel:{control:!1,description:`Called when modal is cancelled`,table:{type:{summary:`(e: React.MouseEvent) => void`}}}},decorators:[e=>(0,q.jsx)(e,{})]},Y=()=>{let e=(0,W.c)(6),[t,n]=(0,G.useState)(!1),r;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(r={},e[0]=r):r=e[0];let{group_nodes:i}=(0,K.useLazyLoadQuery)(V,r),a;e[1]===i?.edges?a=e[2]:(a=i?.edges?.map(U),e[1]=i?.edges,e[2]=a);let o=a,s;return e[3]!==t||e[4]!==o?(s=o&&o.length>0&&(0,q.jsxs)(_,{direction:`column`,gap:`md`,children:[(0,q.jsx)(S,{onClick:()=>n(!0),children:`Open Modal`}),(0,q.jsx)(z,{selectedProjectFragments:o,open:t,onOk:()=>n(!1),onCancel:()=>n(!1)})]}),e[3]=t,e[4]=o,e[5]=s):s=e[5],s},X={name:`Basic`,parameters:{docs:{description:{story:`Edit multiple projects at once.`}}},render:()=>(0,q.jsx)(O,{mockResolvers:{Query:()=>({project_resource_policies:[{id:`policy-1`,name:`default`},{id:`policy-2`,name:`premium`},{id:`policy-3`,name:`unlimited`}]}),ModifyGroup:()=>({ok:!0})},children:(0,q.jsx)(Y,{})})},Z=[`Default`],X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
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
}`,...X.parameters?.docs?.source},description:{story:`Bulk edit multiple projects`,...X.parameters?.docs?.description}}}})))()}Q();export{X as Default,Z as __namedExportsOrder,J as default};