import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./castArray-AZdtGfv6.js";import{n as i,t as a}from"./compact-C9OPbfhP.js";import{i as ee,n as te,r as o,t as s}from"./useDebouncedDeferredValue-COo89UKH.js";import{n as c,t as l}from"./map-CLZMgxwS.js";import{t as u}from"./jsx-runtime-MKhVqBIO.js";import{n as ne,t as d}from"./useBAIi18n-BuDs_99P.js";import{t as re}from"./compiler-runtime-DU4U6aph.js";import{b as ie,d as ae,t as f}from"./hooks-DkbslT0r.js";import{t as p}from"./react-relay-CDKBZFrB.js";import{n as m,t as oe}from"./combineFilters-CNBp3jue.js";import{a as h}from"./helper-Cr8zGYIh.js";import{n as g,t as se}from"./BAIComplexSelect-B1iFcY1V.js";import{n as _,t as v}from"./RelayResolver-BK8h-MjU.js";var y;function b(){return(b=e((()=>{y=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`limit`},t={defaultValue:null,kind:`LocalArgument`,name:`selectedFilter`},n={defaultValue:null,kind:`LocalArgument`,name:`skipSelected`},r=[{condition:`skipSelected`,kind:`Condition`,passingValue:!1,selections:[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`selectedFilter`},{kind:`Variable`,name:`limit`,variableName:`limit`}],concreteType:`UserPage`,kind:`LinkedField`,name:`adminUsers`,plural:!1,selections:[{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null}],storageKey:null}],storageKey:null}]}];return{fragment:{argumentDefinitions:[e,t,n],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectValueQuery`,selections:r,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,e,n],kind:`Operation`,name:`BAIAdminUserV2SelectValueQuery`,selections:r},params:{cacheID:`48ec2bf7ebe19b05d873148a764c9aa5`,id:null,metadata:{},name:`BAIAdminUserV2SelectValueQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectValueQuery(
  $selectedFilter: AdminUserFilter
  $limit: Int!
  $skipSelected: Boolean!
) {
  adminUsers(filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {
    items {
      id
      entityId
      email
    }
  }
}
`}}})(),y.hash=`fe7df75a985058f90d37aed32b0cba35`})))()}var x;function S(){return(S=e((()=>{x=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`filter`},t={defaultValue:null,kind:`LocalArgument`,name:`limit`},n={defaultValue:null,kind:`LocalArgument`,name:`offset`},r={defaultValue:null,kind:`LocalArgument`,name:`orderBy`},i=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`offset`,variableName:`offset`},{kind:`Variable`,name:`orderBy`,variableName:`orderBy`}],concreteType:`UserPage`,kind:`LinkedField`,name:`adminUsers`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`username`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:[e,t,n,r],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[n,t,e,r],kind:`Operation`,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i},params:{cacheID:`1df646b8a22a7cfebd5ac30e322c4462`,id:null,metadata:{},name:`BAIAdminUserV2SelectPaginatedQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectPaginatedQuery(
  $offset: Int!
  $limit: Int!
  $filter: AdminUserFilter
  $orderBy: [UserOrderBy!]
) {
  adminUsers(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {
    totalCount
    items {
      id
      entityId
      username
      email
      fullName
    }
  }
}
`}}})(),x.hash=`1911a294ccd8db590b89816b553ef5d5`})))()}function ce(e){return e.adminUsers}function le(e){return e.value}var ue,C,de,fe,w;function T(){return(T=e((()=>{b(),S(),ue=re(),m(),h(),f(),d(),s(),o(),g(),i(),n(),l(),C=t(),de=p(),fe=u(),w=e=>{"use memo";let t=(0,ue.c)(50),n,i,o,s,l,u,d;t[0]===e?(n=t[1],i=t[2],o=t[3],s=t[4],l=t[5],u=t[6],d=t[7]):({filter:n,excludeInactive:l,valuePropName:u,multiple:d,isLoading:i,ref:o,...s}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=s,t[5]=l,t[6]=u,t[7]=d);let re=l!==void 0&&l,f=u===void 0?`email`:u,p=d!==void 0&&d,{t:m}=ne(),h;t[8]===Symbol.for(`react.memo_cache_sentinel`)?(h={valuePropName:`value`,trigger:`onChange`},t[8]=h):h=t[8];let[g,_]=ae(s,h),v;t[9]===Symbol.for(`react.memo_cache_sentinel`)?(v={valuePropName:`open`,trigger:`onOpenChange`,defaultValuePropName:`defaultOpen`},t[9]=v):v=t[9];let[b,S]=ae(s,v),w=(0,C.useDeferredValue)(b),[T,E]=(0,C.useState)(``),D=te(T),[O,k]=(0,C.useTransition)(),[pe,A]=ie(),j=(0,C.useDeferredValue)(pe),M=oe([re?{isActive:!0}:null,n]),N=(0,C.useDeferredValue)(g),P;t[10]===N?P=t[11]:(P=N??[],t[10]=N,t[11]=P);let F=a(r(P)),I=f===`id`&&F.length>0,L=I?`store-or-network`:`store-only`,R;t[12]!==j||t[13]!==L?(R={fetchPolicy:L,fetchKey:j},t[12]=j,t[13]=L,t[14]=R):R=t[14];let{adminUsers:z}=(0,de.useLazyLoadQuery)(y,{selectedFilter:I?oe([{entityId:{in:F}},M]):null,limit:Math.max(F.length,1),skipSelected:!I},R),B;t[15]===Symbol.for(`react.memo_cache_sentinel`)?(B={limit:10},t[15]=B):B=t[15];let V=w?`network-only`:`store-only`,H;t[16]!==j||t[17]!==V?(H={fetchPolicy:V,fetchKey:j},t[16]=j,t[17]=V,t[18]=H):H=t[18];let U;t[19]===Symbol.for(`react.memo_cache_sentinel`)?(U={getPage:ce},t[19]=U):U=t[19];let{paginationData:W,result:me,loadNext:G,isLoadingNext:he}=ee(x,B,{filter:oe([M,D?{email:{iContains:D}}:null]),orderBy:[{email:`ASC`}]},H,U),K,q;t[20]===A?(K=t[21],q=t[22]):(K=()=>({refetch:()=>{k(()=>{A()})}}),q=[A,k],t[20]=A,t[21]=K,t[22]=q),(0,C.useImperativeHandle)(o,K,q);let J;t[23]===f?J=t[24]:(J=e=>{if(e)return f===`id`?e.entityId:e.email??void 0},t[23]=f,t[24]=J);let Y=J,X;if(t[25]!==Y||t[26]!==W){let e;t[28]===Y?e=t[29]:(e=e=>{let t=Y(e);return t?{value:t,label:e?.email??t,description:e?.fullName??void 0}:null},t[28]=Y,t[29]=e),X=a(c(W,e)),t[25]=Y,t[26]=W,t[27]=X}else X=t[27];let ge=X,_e;bb0:{let e;t[30]===Y?e=t[31]:(e=e=>{let t=Y(e);return t?[t,e.email]:null},t[30]=Y,t[31]=e);let n=new Map(a(c(z?.items,e))),r=c(F,e=>({label:n.get(e)??e,value:e}));if(p){_e=r;break bb0}_e=r[0]??null}let ve=_e,Z;t[32]===m?Z=t[33]:(Z=m(`comp:BAIUserSelect.SelectUser`),t[32]=m,t[33]=Z);let ye=i||g!==N||b!==w||T!==D||O,be=me.adminUsers?.totalCount,Q;t[34]!==p||t[35]!==_?(Q=e=>{let t=a(r(e??[])),n=c(t,le);_(p?n:n[0],p?t:t[0])},t[34]=p,t[35]=_,t[36]=Q):Q=t[36];let $;return t[37]!==he||t[38]!==ve||t[39]!==G||t[40]!==p||t[41]!==ge||t[42]!==T||t[43]!==s||t[44]!==S||t[45]!==Z||t[46]!==ye||t[47]!==be||t[48]!==Q?($=(0,fe.jsx)(se,{placeholder:Z,...s,multiple:p,isLoading:ye,isLoadingNext:he,total:be,options:ge,value:ve,onChange:Q,searchValue:T,onSearch:E,onOpenChange:S,endReached:G}),t[37]=he,t[38]=ve,t[39]=G,t[40]=p,t[41]=ge,t[42]=T,t[43]=s,t[44]=S,t[45]=Z,t[46]=ye,t[47]=be,t[48]=Q,t[49]=$):$=t[49],$}})))()}var E,D,O,k,pe,A,j,M,N,P,F,I,L,R,z;function B(){return(B=e((()=>{_(),T(),E=t(),D=u(),O={title:`Fragments/BAIAdminUserV2Select`,component:w,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIAdminUserV2Select** — superadmin-only user picker over `adminUsersV2` (managers >= 26.2.0). Built on `BAIComplexSelect`.\n\n- `valuePropName`: `'email'` (default) or `'id'` — which field is the plain-key value. Only `'id'` runs the `uuid in` label-resolution query; with emails the key already is the label.\n- `filter` / `excludeInactive`: composed into a `UserV2Filter` through the schema's `AND` combinator, together with the debounced `email: { iContains }` search.\n- Pagination is offset mode (`limit`/`offset`) — the V2 connections reject a mix with `first`/`after` at runtime.\n\nSee `BAIComplexSelect.stories.tsx` for the underlying popup-body component with static options.\n        "}}},argTypes:{value:{control:!1},onChange:{control:!1},filter:{control:!1},multiple:{control:{type:`boolean`}},excludeInactive:{control:{type:`boolean`}},valuePropName:{control:{type:`select`},options:[`email`,`id`]}}},k=[{id:`VXNlclYyOjE=`,basicInfo:{username:`admin`,email:`admin@example.com`,fullName:`System Administrator`}},{id:`VXNlclYyOjI=`,basicInfo:{username:`alice`,email:`alice@example.com`,fullName:`Alice Kim`}},{id:`VXNlclYyOjM=`,basicInfo:{username:`bob`,email:`bob@example.com`,fullName:`Bob Lee`}},{id:`VXNlclYyOjQ=`,basicInfo:{username:`carol`,email:`carol@example.com`,fullName:`Carol Park`}}],pe={Query:()=>({adminUsersV2:{count:k.length,edges:k.map(e=>({node:e}))}})},A={Query:()=>({adminUsersV2:{count:0,edges:[]}})},j=({initialValue:e=null,resolvers:t=pe,...n})=>{let[r,i]=(0,E.useState)(e);return(0,D.jsx)(v,{mockResolvers:t,children:(0,D.jsx)(w,{...n,value:r,onChange:e=>i(e??null)})})},M={name:`Single Select`,parameters:{docs:{description:{story:'Single user select, `valuePropName="email"` (default).'}}},render:e=>(0,D.jsx)(j,{...e,label:`User`})},N={name:`Multiple Select`,parameters:{docs:{description:{story:`Multi-selection: the value is an array of keys and the trigger lists the selected emails.`}}},render:e=>(0,D.jsx)(j,{...e,label:`Users`,multiple:!0,initialValue:[`admin@example.com`]})},P={name:`Exclude Inactive Users`,parameters:{docs:{description:{story:"`excludeInactive` composes `status: { equals: ACTIVE }` into the `UserV2Filter`."}}},render:e=>(0,D.jsx)(j,{...e,label:`User`,excludeInactive:!0})},F={name:`ID-valued`,parameters:{docs:{description:{story:'`valuePropName="id"` — the plain-key value is the local user UUID, which is what `partialBulkAssignRoles` and friends take. This is the only mode that runs the `uuid in` label-resolution query.'}}},render:e=>(0,D.jsx)(j,{...e,label:`User`,valuePropName:`id`})},I={parameters:{docs:{description:{story:"Caller-side `isLoading`, which spins the trigger the same way the internal debounce and refetch pending states do."}}},render:e=>(0,D.jsx)(j,{...e,label:`User`,isLoading:!0,isDisabled:!0})},L={parameters:{docs:{description:{story:`No users match the query — the popup shows the shared empty-state text.`}}},render:e=>(0,D.jsx)(j,{...e,label:`User`,resolvers:A,defaultOpen:!0})},R={parameters:{docs:{description:{story:"The error status a form item sets when its `required` rule fails."}}},render:e=>(0,D.jsx)(j,{...e,label:`User`,status:{type:`error`,message:`Please select users.`}})},z=[`Basic`,`Multiple`,`ExcludeInactive`,`IdValued`,`Loading`,`Empty`,`Error`],M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: 'Single Select',
  parameters: {
    docs: {
      description: {
        story: 'Single user select, \`valuePropName="email"\` (default).'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" />
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  name: 'Multiple Select',
  parameters: {
    docs: {
      description: {
        story: 'Multi-selection: the value is an array of keys and the trigger lists the selected emails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Users" multiple initialValue={['admin@example.com']} />
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: 'Exclude Inactive Users',
  parameters: {
    docs: {
      description: {
        story: '\`excludeInactive\` composes \`status: { equals: ACTIVE }\` into the \`UserV2Filter\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" excludeInactive />
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'ID-valued',
  parameters: {
    docs: {
      description: {
        story: '\`valuePropName="id"\` — the plain-key value is the local user UUID, which is what \`partialBulkAssignRoles\` and friends take. This is the only mode that runs the \`uuid in\` label-resolution query.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" valuePropName="id" />
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Caller-side \`isLoading\`, which spins the trigger the same way the internal debounce and refetch pending states do.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" isLoading isDisabled />
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'No users match the query — the popup shows the shared empty-state text.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" resolvers={emptyResolvers} defaultOpen />
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'The error status a form item sets when its \`required\` rule fails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" status={{
    type: 'error',
    message: 'Please select users.'
  }} />
}`,...R.parameters?.docs?.source}}}})))()}B();export{M as Basic,L as Empty,R as Error,P as ExcludeInactive,F as IdValued,I as Loading,N as Multiple,z as __namedExportsOrder,O as default};