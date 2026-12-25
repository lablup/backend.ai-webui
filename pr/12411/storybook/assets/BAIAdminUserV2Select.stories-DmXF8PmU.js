import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./castArray-AZdtGfv6.js";import{n as i,t as a}from"./compact-C9OPbfhP.js";import{m as ee,r as te,t as o}from"./hooks-BvNE2bSd.js";import{n as s,t as c}from"./map-CLZMgxwS.js";import{t as l}from"./jsx-runtime-MKhVqBIO.js";import{n as ne,t as u}from"./useBAIi18n-CR2mSYWP.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as re}from"./react-relay-CDKBZFrB.js";import{_ as ie,s as f}from"./helper-CflGUxlz.js";import{i as ae,n as oe,r as p,t as m}from"./usePaginatedQuery-Dk2816MV.js";import{n as h,t as se}from"./BAIComplexSelect-CpBneqKA.js";import{n as g,t as _}from"./RelayResolver-BK8h-MjU.js";var ce;function v(){return(v=e((()=>{ce=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`limit`},t={defaultValue:null,kind:`LocalArgument`,name:`selectedFilter`},n={defaultValue:null,kind:`LocalArgument`,name:`skipSelected`},r=[{condition:`skipSelected`,kind:`Condition`,passingValue:!1,selections:[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`selectedFilter`},{kind:`Variable`,name:`limit`,variableName:`limit`}],concreteType:`UserPage`,kind:`LinkedField`,name:`adminUsers`,plural:!1,selections:[{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null}],storageKey:null}],storageKey:null}]}];return{fragment:{argumentDefinitions:[e,t,n],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectValueQuery`,selections:r,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,e,n],kind:`Operation`,name:`BAIAdminUserV2SelectValueQuery`,selections:r},params:{cacheID:`48ec2bf7ebe19b05d873148a764c9aa5`,id:null,metadata:{},name:`BAIAdminUserV2SelectValueQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectValueQuery(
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
`}}})(),ce.hash=`fe7df75a985058f90d37aed32b0cba35`})))()}var le;function y(){return(y=e((()=>{le=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`filter`},t={defaultValue:null,kind:`LocalArgument`,name:`limit`},n={defaultValue:null,kind:`LocalArgument`,name:`offset`},r={defaultValue:null,kind:`LocalArgument`,name:`orderBy`},i=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`offset`,variableName:`offset`},{kind:`Variable`,name:`orderBy`,variableName:`orderBy`}],concreteType:`UserPage`,kind:`LinkedField`,name:`adminUsers`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`username`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:[e,t,n,r],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[n,t,e,r],kind:`Operation`,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i},params:{cacheID:`1df646b8a22a7cfebd5ac30e322c4462`,id:null,metadata:{},name:`BAIAdminUserV2SelectPaginatedQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectPaginatedQuery(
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
`}}})(),le.hash=`1911a294ccd8db590b89816b553ef5d5`})))()}function ue(e){return e.adminUsers}function de(e){return e.value}var fe,b,pe,me,x;function S(){return(S=e((()=>{v(),y(),fe=d(),f(),p(),o(),u(),m(),h(),i(),n(),c(),b=t(),pe=re(),me=l(),x=e=>{"use memo";let t=(0,fe.c)(50),n,i,o,c,l,u,d;t[0]===e?(n=t[1],i=t[2],o=t[3],c=t[4],l=t[5],u=t[6],d=t[7]):({filter:n,excludeInactive:l,valuePropName:u,multiple:d,isLoading:i,ref:o,...c}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=c,t[5]=l,t[6]=u,t[7]=d);let re=l!==void 0&&l,f=u===void 0?`email`:u,p=d!==void 0&&d,{t:m}=ne(),h;t[8]===Symbol.for(`react.memo_cache_sentinel`)?(h={valuePropName:`value`,trigger:`onChange`},t[8]=h):h=t[8];let[g,_]=ee(c,h),v;t[9]===Symbol.for(`react.memo_cache_sentinel`)?(v={valuePropName:`open`,trigger:`onOpenChange`,defaultValuePropName:`defaultOpen`},t[9]=v):v=t[9];let[y,x]=ee(c,v),S=(0,b.useDeferredValue)(y),[C,w]=(0,b.useState)(``),T=ae(C),[E,D]=(0,b.useTransition)(),[he,O]=te(),k=(0,b.useDeferredValue)(he),A=ie([re?{isActive:!0}:null,n]),j=(0,b.useDeferredValue)(g),M;t[10]===j?M=t[11]:(M=j??[],t[10]=j,t[11]=M);let N=a(r(M)),P=f===`id`&&N.length>0,F=P?`store-or-network`:`store-only`,I;t[12]!==k||t[13]!==F?(I={fetchPolicy:F,fetchKey:k},t[12]=k,t[13]=F,t[14]=I):I=t[14];let{adminUsers:L}=(0,pe.useLazyLoadQuery)(ce,{selectedFilter:P?ie([{entityId:{in:N}},A]):null,limit:Math.max(N.length,1),skipSelected:!P},I),R;t[15]===Symbol.for(`react.memo_cache_sentinel`)?(R={limit:10},t[15]=R):R=t[15];let z=S?`network-only`:`store-only`,B;t[16]!==k||t[17]!==z?(B={fetchPolicy:z,fetchKey:k},t[16]=k,t[17]=z,t[18]=B):B=t[18];let V;t[19]===Symbol.for(`react.memo_cache_sentinel`)?(V={getPage:ue},t[19]=V):V=t[19];let{paginationData:H,result:ge,loadNext:U,isLoadingNext:W}=oe(le,R,{filter:ie([A,T?{email:{iContains:T}}:null]),orderBy:[{email:`ASC`}]},B,V),G,K;t[20]===O?(G=t[21],K=t[22]):(G=()=>({refetch:()=>{D(()=>{O()})}}),K=[O,D],t[20]=O,t[21]=G,t[22]=K),(0,b.useImperativeHandle)(o,G,K);let q;t[23]===f?q=t[24]:(q=e=>{if(e)return f===`id`?e.entityId:e.email??void 0},t[23]=f,t[24]=q);let J=q,Y;if(t[25]!==J||t[26]!==H){let e;t[28]===J?e=t[29]:(e=e=>{let t=J(e);return t?{value:t,label:e?.email??t,description:e?.fullName??void 0}:null},t[28]=J,t[29]=e),Y=a(s(H,e)),t[25]=J,t[26]=H,t[27]=Y}else Y=t[27];let X=Y,_e;bb0:{let e;t[30]===J?e=t[31]:(e=e=>{let t=J(e);return t?[t,e.email]:null},t[30]=J,t[31]=e);let n=new Map(a(s(L?.items,e))),r=s(N,e=>({label:n.get(e)??e,value:e}));if(p){_e=r;break bb0}_e=r[0]??null}let ve=_e,Z;t[32]===m?Z=t[33]:(Z=m(`comp:BAIUserSelect.SelectUser`),t[32]=m,t[33]=Z);let ye=i||g!==j||y!==S||C!==T||E,be=ge.adminUsers?.totalCount,Q;t[34]!==p||t[35]!==_?(Q=e=>{let t=a(r(e??[])),n=s(t,de);_(p?n:n[0],p?t:t[0])},t[34]=p,t[35]=_,t[36]=Q):Q=t[36];let $;return t[37]!==W||t[38]!==ve||t[39]!==U||t[40]!==p||t[41]!==X||t[42]!==C||t[43]!==c||t[44]!==x||t[45]!==Z||t[46]!==ye||t[47]!==be||t[48]!==Q?($=(0,me.jsx)(se,{placeholder:Z,...c,multiple:p,isLoading:ye,isLoadingNext:W,total:be,options:X,value:ve,onChange:Q,searchValue:C,onSearch:w,onOpenChange:x,endReached:U}),t[37]=W,t[38]=ve,t[39]=U,t[40]=p,t[41]=X,t[42]=C,t[43]=c,t[44]=x,t[45]=Z,t[46]=ye,t[47]=be,t[48]=Q,t[49]=$):$=t[49],$}})))()}var C,w,T,E,D,he,O,k,A,j,M,N,P,F,I;function L(){return(L=e((()=>{g(),S(),C=t(),w=l(),T={title:`Fragments/BAIAdminUserV2Select`,component:x,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIAdminUserV2Select** — superadmin-only user picker over `adminUsersV2` (managers >= 26.2.0). Built on `BAIComplexSelect`.\n\n- `valuePropName`: `'email'` (default) or `'id'` — which field is the plain-key value. Only `'id'` runs the `uuid in` label-resolution query; with emails the key already is the label.\n- `filter` / `excludeInactive`: composed into a `UserV2Filter` through the schema's `AND` combinator, together with the debounced `email: { iContains }` search.\n- Pagination is offset mode (`limit`/`offset`) — the V2 connections reject a mix with `first`/`after` at runtime.\n\nSee `BAIComplexSelect.stories.tsx` for the underlying popup-body component with static options.\n        "}}},argTypes:{value:{control:!1},onChange:{control:!1},filter:{control:!1},multiple:{control:{type:`boolean`}},excludeInactive:{control:{type:`boolean`}},valuePropName:{control:{type:`select`},options:[`email`,`id`]}}},E=[{id:`VXNlclYyOjE=`,basicInfo:{username:`admin`,email:`admin@example.com`,fullName:`System Administrator`}},{id:`VXNlclYyOjI=`,basicInfo:{username:`alice`,email:`alice@example.com`,fullName:`Alice Kim`}},{id:`VXNlclYyOjM=`,basicInfo:{username:`bob`,email:`bob@example.com`,fullName:`Bob Lee`}},{id:`VXNlclYyOjQ=`,basicInfo:{username:`carol`,email:`carol@example.com`,fullName:`Carol Park`}}],D={Query:()=>({adminUsersV2:{count:E.length,edges:E.map(e=>({node:e}))}})},he={Query:()=>({adminUsersV2:{count:0,edges:[]}})},O=({initialValue:e=null,resolvers:t=D,...n})=>{let[r,i]=(0,C.useState)(e);return(0,w.jsx)(_,{mockResolvers:t,children:(0,w.jsx)(x,{...n,value:r,onChange:e=>i(e??null)})})},k={name:`Single Select`,parameters:{docs:{description:{story:'Single user select, `valuePropName="email"` (default).'}}},render:e=>(0,w.jsx)(O,{...e,label:`User`})},A={name:`Multiple Select`,parameters:{docs:{description:{story:`Multi-selection: the value is an array of keys and the trigger lists the selected emails.`}}},render:e=>(0,w.jsx)(O,{...e,label:`Users`,multiple:!0,initialValue:[`admin@example.com`]})},j={name:`Exclude Inactive Users`,parameters:{docs:{description:{story:"`excludeInactive` composes `status: { equals: ACTIVE }` into the `UserV2Filter`."}}},render:e=>(0,w.jsx)(O,{...e,label:`User`,excludeInactive:!0})},M={name:`ID-valued`,parameters:{docs:{description:{story:'`valuePropName="id"` — the plain-key value is the local user UUID, which is what `partialBulkAssignRoles` and friends take. This is the only mode that runs the `uuid in` label-resolution query.'}}},render:e=>(0,w.jsx)(O,{...e,label:`User`,valuePropName:`id`})},N={parameters:{docs:{description:{story:"Caller-side `isLoading`, which spins the trigger the same way the internal debounce and refetch pending states do."}}},render:e=>(0,w.jsx)(O,{...e,label:`User`,isLoading:!0,isDisabled:!0})},P={parameters:{docs:{description:{story:`No users match the query — the popup shows the shared empty-state text.`}}},render:e=>(0,w.jsx)(O,{...e,label:`User`,resolvers:he,defaultOpen:!0})},F={parameters:{docs:{description:{story:"The error status a form item sets when its `required` rule fails."}}},render:e=>(0,w.jsx)(O,{...e,label:`User`,status:{type:`error`,message:`Please select users.`}})},I=[`Basic`,`Multiple`,`ExcludeInactive`,`IdValued`,`Loading`,`Empty`,`Error`],k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  name: 'Single Select',
  parameters: {
    docs: {
      description: {
        story: 'Single user select, \`valuePropName="email"\` (default).'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" />
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  name: 'Multiple Select',
  parameters: {
    docs: {
      description: {
        story: 'Multi-selection: the value is an array of keys and the trigger lists the selected emails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Users" multiple initialValue={['admin@example.com']} />
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  name: 'Exclude Inactive Users',
  parameters: {
    docs: {
      description: {
        story: '\`excludeInactive\` composes \`status: { equals: ACTIVE }\` into the \`UserV2Filter\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" excludeInactive />
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: 'ID-valued',
  parameters: {
    docs: {
      description: {
        story: '\`valuePropName="id"\` — the plain-key value is the local user UUID, which is what \`partialBulkAssignRoles\` and friends take. This is the only mode that runs the \`uuid in\` label-resolution query.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" valuePropName="id" />
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Caller-side \`isLoading\`, which spins the trigger the same way the internal debounce and refetch pending states do.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" isLoading isDisabled />
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'No users match the query — the popup shows the shared empty-state text.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" resolvers={emptyResolvers} defaultOpen />
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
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
}`,...F.parameters?.docs?.source}}}})))()}L();export{k as Basic,P as Empty,F as Error,j as ExcludeInactive,M as IdValued,N as Loading,A as Multiple,I as __namedExportsOrder,T as default};