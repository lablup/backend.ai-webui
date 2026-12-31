import{a as S,r as B,j as o,a5 as Q}from"./iframe-BOaoiCKY.js";import{R as C}from"./RelayResolver-Ccc7Ihi1.js";import{B as T}from"./BAIButton-CBrZnNZn.js";import{B as R}from"./BAIFlex-EFK0ZP7m.js";import{b as D}from"./index-82hwJWzr.js";import{B as $}from"./BAIListAlert-BEOwRftD.js";import{B as N}from"./BAIModal-CJvidWv8.js";import{B as q}from"./BAISelect-DU0LVJjs.js";import{B as O}from"./BAIProjectResourcePolicySelect-CPk5m6LX.js";import{r as L}from"./index-XPwIbk8-.js";import{i as U}from"./includes-BCXRThiu.js";import{c as V}from"./compact-CU4PNV0P.js";import{i as W}from"./isNumber-C3Z_LxTK.js";import{j as z}from"./join-DKskq_cE.js";import{i as H}from"./isEmpty-BBMFtvrb.js";import{F as j}from"./engine-BpjkAPes.js";import{m as F}from"./map-BZ7hSBu6.js";import{f as J}from"./filter-DzRPF2bz.js";import{u as X}from"./uniq-CdoF8rTQ.js";import{c as Y}from"./castArray-ClZLbDVg.js";import"./preload-helper-Dp1pzeXC.js";import"./index-DdqBKkQG.js";import"./astryxLabel-CMP7dlD8.js";import"./useConnectedBAIClient-yorfm4tc.js";import"./reactQueryAlias-BTIR-mvi.js";import"./useEventNotStable-BlAIaO7f.js";import"./BAIAlert-FMcKLQfC.js";import"./Banner-blTvy-ak.js";import"./isRenderable-BUV0eL6r.js";import"./composeEventHandlers-BolWE7qY.js";import"./VStack-D94cW3wy.js";import"./isString-CHXUd9-t.js";import"./InputClearButton-DeoqSwzu.js";import"./useResolvedRequired-Z2wBrH9H.js";import"./useDevWarning-DmC-DzgS.js";import"./Selector-CdE35pUv.js";import"./useFocusReturnVisibility-C-n9ULox.js";import"./SelectorOption-_NDMXQAF.js";import"./Item-C_p0iISo.js";import"./InputGroupContext-DjASAtME.js";import"./usePopover-BkLg3tmJ.js";import"./rtlStyles-T4i24HtE.js";import"./useIndicator-DJxhq7tI.js";import"./Divider-BXQ3xjMt.js";import"./Badge-Dme3TYia.js";import"./CheckboxInput-BTCcrjvg.js";import"./sortBy-BbzsNxqG.js";import"./_baseFlatten-Cu9LaETN.js";import"./toString-DbnjcXh7.js";import"./isSymbol-BfgZUe45.js";import"./_baseGet-CpwVMq4y.js";import"./_baseEach-r7_N4aFo.js";import"./get-CqKtKMMj.js";import"./identity-DKeuBCMA.js";import"./_overRest-DMxtwdLT.js";import"./_defineProperty-5XcRFGmd.js";import"./_isIterateeCall-CcEPYi6t.js";import"./_baseIndexOf-Be9UPhX8.js";import"./_baseFindIndex-Cj99RmFE.js";import"./toInteger-Bl85UpWq.js";import"./toFinite-CNGDErjX.js";import"./_trimmedEndIndex-DuQxD0U0.js";import"./circle-question-mark-qyOfkEyC.js";import"./_baseUniq-VEbEORyl.js";import"./noop-DX6rZLP_.js";const Z=()=>{const{t:r}=S(),l=e=>typeof e=="object"&&e!==null,n=e=>{const s=e&&typeof e=="object"&&"errors"in e?e.errors:void 0;if(!Array.isArray(s))return;const m=s.map(a=>a==null?void 0:a.message).filter(a=>!H(a));return m.length>0?m.join(`
`):void 0};return{getErrorMessage:(e,s)=>{const m=typeof s=="string"?{defaultMessage:s}:s??{},{defaultMessage:a,verbosity:f="normal"}=m;let t=a||r("error.UnknownError");if(!e||!l(e))return t;const y=n(e.response);if(y)t=y;else if(e.msg||e.message){const d=e.msg||e.message||"";t=U(d,"Traceback")?t:d}else e.title&&(t=e.title);if(f==="detail"){const d=V([W(e.statusCode)?`HTTP ${e.statusCode}`:null,e.error_code||null]);return d.length>0?`${t} (${d.join(", ")})`:t}return e.error_code&&(t=z([t,`(${e.error_code})`]," ")),t}}},w=(function(){var r=[{defaultValue:null,kind:"LocalArgument",name:"gid"},{defaultValue:null,kind:"LocalArgument",name:"props"}],l=[{alias:null,args:[{kind:"Variable",name:"gid",variableName:"gid"},{kind:"Variable",name:"props",variableName:"props"}],concreteType:"ModifyGroup",kind:"LinkedField",name:"modify_group",plural:!1,selections:[{alias:null,args:null,kind:"ScalarField",name:"ok",storageKey:null},{alias:null,args:null,kind:"ScalarField",name:"msg",storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:r,kind:"Fragment",metadata:null,name:"BAIProjectBulkEditModalProjectMutation",selections:l,type:"Mutation",abstractKey:null},kind:"Request",operation:{argumentDefinitions:r,kind:"Operation",name:"BAIProjectBulkEditModalProjectMutation",selections:l},params:{cacheID:"52e2385b86c501323b5bb2350b786b46",id:null,metadata:{},name:"BAIProjectBulkEditModalProjectMutation",operationKind:"mutation",text:`mutation BAIProjectBulkEditModalProjectMutation(
  $gid: UUID!
  $props: ModifyGroupInput!
) {
  modify_group(gid: $gid, props: $props) {
    ok
    msg
  }
}
`}}})();w.hash="7408f98e975a0d88a6bb46051467cfcf";const K={argumentDefinitions:[],kind:"Fragment",metadata:{plural:!0},name:"BAIProjectBulkEditModalFragment",selections:[{alias:null,args:null,kind:"ScalarField",name:"id",storageKey:null},{alias:null,args:null,kind:"ScalarField",name:"name",storageKey:null},{alias:null,args:null,kind:"ScalarField",name:"row_id",storageKey:null}],type:"GroupNode",abstractKey:null};K.hash="10772c6331209f8670097b9a3249fbbd";const _=({selectedProjectFragments:r,onCancelAfterPartialSave:l,...n})=>{const{t:i}=S(),{message:e}=Q.useApp(),{getErrorMessage:s}=Z(),[m]=j.useForm(),[a,f]=B.useState(!1),t=B.useRef(new Set),y=D(w),d=L.useFragment(K,r);return o.jsx(N,{...n,confirmLoading:a,title:i("comp:BAIProjectBulkEditModal.UpdateMultipleProjects"),okText:i("general.button.Save"),cancelButtonProps:{disabled:a},closable:!a,maskClosable:!a,keyboard:!a,onCancel:u=>{var h;const k=[...t.current];t.current.clear(),(h=n.onCancel)==null||h.call(n,u),k.length>0&&(l==null||l(k))},onOk:u=>{f(!0),m.validateFields().then(async k=>{var I;const E=(await Promise.allSettled(F(J(d,c=>!!c.row_id),async({id:c,row_id:M})=>{const{modify_group:p}=await y({gid:M??"",props:{resource_policy:k.resource_policy}});if(!(p!=null&&p.ok))throw new Error((p==null?void 0:p.msg)??"");t.current.add(c)}))).filter(c=>c.status==="rejected");if(E.length>0){X(E.flatMap(({reason:c})=>Y(c).map(M=>s(M)))).forEach(c=>e.error(c));return}t.current.clear(),(I=n.onOk)==null||I.call(n,u)}).finally(()=>f(!1))},children:o.jsxs(R,{direction:"column",align:"stretch",gap:"md",children:[o.jsx($,{type:"info",showIcon:!0,ghostInfoBg:!1,title:i("comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated"),items:F(d,u=>({key:u.row_id,content:u.name}))}),o.jsx(j,{form:m,children:o.jsx(B.Suspense,{fallback:o.jsx(j.Item,{label:i("comp:BAIProjectBulkEditModal.ProjectResourcePolicy"),children:o.jsx(q,{loading:!0})}),children:o.jsx(j.Item,{label:i("comp:BAIProjectBulkEditModal.ProjectResourcePolicy"),name:"resource_policy",children:o.jsx(O,{})})})})]})})},G=(function(){var r=[{kind:"Literal",name:"first",value:3},{kind:"Literal",name:"offset",value:0}];return{fragment:{argumentDefinitions:[],kind:"Fragment",metadata:null,name:"BAIProjectBulkEditModalStoriesQuery",selections:[{alias:null,args:r,concreteType:"GroupConnection",kind:"LinkedField",name:"group_nodes",plural:!1,selections:[{alias:null,args:null,concreteType:"GroupEdge",kind:"LinkedField",name:"edges",plural:!0,selections:[{alias:null,args:null,concreteType:"GroupNode",kind:"LinkedField",name:"node",plural:!1,selections:[{args:null,kind:"FragmentSpread",name:"BAIProjectBulkEditModalFragment"}],storageKey:null}],storageKey:null}],storageKey:"group_nodes(first:3,offset:0)"}],type:"Query",abstractKey:null},kind:"Request",operation:{argumentDefinitions:[],kind:"Operation",name:"BAIProjectBulkEditModalStoriesQuery",selections:[{alias:null,args:r,concreteType:"GroupConnection",kind:"LinkedField",name:"group_nodes",plural:!1,selections:[{alias:null,args:null,concreteType:"GroupEdge",kind:"LinkedField",name:"edges",plural:!0,selections:[{alias:null,args:null,concreteType:"GroupNode",kind:"LinkedField",name:"node",plural:!1,selections:[{alias:null,args:null,kind:"ScalarField",name:"id",storageKey:null},{alias:null,args:null,kind:"ScalarField",name:"name",storageKey:null},{alias:null,args:null,kind:"ScalarField",name:"row_id",storageKey:null}],storageKey:null}],storageKey:null}],storageKey:"group_nodes(first:3,offset:0)"}]},params:{cacheID:"681bcc2fc043801367139278748459f5",id:null,metadata:{},name:"BAIProjectBulkEditModalStoriesQuery",operationKind:"query",text:`query BAIProjectBulkEditModalStoriesQuery {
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
`}}})();G.hash="99a682fa622f83ed529364e1a889fbda";const ut={title:"Fragments/BAIProjectBulkEditModal",component:_,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:`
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
        `}}},argTypes:{selectedProjectFragments:{control:!1,description:"GraphQL fragment reference for selected projects",table:{type:{summary:"BAIProjectBulkEditModalFragment$key"}}},open:{control:!1,description:"Whether the modal is visible (managed by parent component)",table:{type:{summary:"boolean"},defaultValue:{summary:"false"}}},onOk:{control:!1,description:"Called after all mutations complete successfully",table:{type:{summary:"(e: React.MouseEvent) => void"}}},onCancel:{control:!1,description:"Called when modal is cancelled",table:{type:{summary:"(e: React.MouseEvent) => void"}}}},decorators:[r=>o.jsx(r,{})]},ee=()=>{var e;const[r,l]=B.useState(!1),{group_nodes:n}=L.useLazyLoadQuery(G,{}),i=(e=n==null?void 0:n.edges)==null?void 0:e.map(s=>s.node);return i&&i.length>0&&o.jsxs(R,{direction:"column",gap:"md",children:[o.jsx(T,{onClick:()=>l(!0),children:"Open Modal"}),o.jsx(_,{selectedProjectFragments:i,open:r,onOk:()=>l(!1),onCancel:()=>l(!1)})]})},g={name:"Basic",parameters:{docs:{description:{story:"Edit multiple projects at once."}}},render:()=>o.jsx(C,{mockResolvers:{Query:()=>({project_resource_policies:[{id:"policy-1",name:"default"},{id:"policy-2",name:"premium"},{id:"policy-3",name:"unlimited"}]}),ModifyGroup:()=>({ok:!0})},children:o.jsx(ee,{})})},pt=["Default"];var P,A,b,v,x;g.parameters={...g.parameters,docs:{...(P=g.parameters)==null?void 0:P.docs,source:{originalSource:`{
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
}`,...(b=(A=g.parameters)==null?void 0:A.docs)==null?void 0:b.source},description:{story:"Bulk edit multiple projects",...(x=(v=g.parameters)==null?void 0:v.docs)==null?void 0:x.description}}};export{g as Default,pt as __namedExportsOrder,ut as default};
