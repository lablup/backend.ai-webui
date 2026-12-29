import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./castArray-AZdtGfv6.js";import{n as i,t as a}from"./compact-C9OPbfhP.js";import{m as ee,r as te,t as o}from"./hooks-Do45RJxV.js";import{n as s,t as ne}from"./find-BDy-bsvW.js";import{n as c,t as l}from"./map-CLZMgxwS.js";import{n as re,t as u}from"./some-DkjZXzzg.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as ie,t as f}from"./useBAIi18n-BoVJHjDW.js";import{t as p}from"./compiler-runtime-DU4U6aph.js";import{n as ae,t as oe}from"./createLucideIcon-BXqG86fR.js";import{t as m}from"./react-relay-CDKBZFrB.js";import{c as h,v as g}from"./helper-BHiYH3sI.js";import{i as se,n as ce,r as _,t as v}from"./usePaginatedQuery-BPHDoxpq.js";import{n as le,t as ue}from"./BAIComplexSelect--dY5q2ma.js";import{n as y,t as b}from"./RelayResolver-BK8h-MjU.js";var x,de;function S(){return(S=e((()=>{ae(),x={name:`mail-plus`,size:24,node:[[`path`,{d:`M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8`,key:`12jkf8`}],[`path`,{d:`m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7`,key:`1ocrg3`}],[`path`,{d:`M19 16v6`,key:`tddt3s`}],[`path`,{d:`M16 19h6`,key:`xwg31i`}]]},x.node,de=oe(x)})))()}var fe;function C(){return(C=e((()=>{fe=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`limit`},t={defaultValue:null,kind:`LocalArgument`,name:`scope`},n={defaultValue:null,kind:`LocalArgument`,name:`selectedFilter`},r={defaultValue:null,kind:`LocalArgument`,name:`skipSelected`},i=[{condition:`skipSelected`,kind:`Condition`,passingValue:!1,selections:[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`selectedFilter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Literal`,name:`orderBy`,value:[{email:`ASC`}]},{kind:`Variable`,name:`scope`,variableName:`scope`}],concreteType:`UserPage`,kind:`LinkedField`,name:`scopedUsers`,plural:!1,selections:[{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}]}];return{fragment:{argumentDefinitions:[e,t,n,r],kind:`Fragment`,metadata:null,name:`BAIScopedUserSelectValueQuery`,selections:i,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,n,e,r],kind:`Operation`,name:`BAIScopedUserSelectValueQuery`,selections:i},params:{cacheID:`e6079285e3d820dc812288bc93dcdb44`,id:null,metadata:{},name:`BAIScopedUserSelectValueQuery`,operationKind:`query`,text:`query BAIScopedUserSelectValueQuery(
  $scope: UserScope!
  $selectedFilter: ScopedUserFilter
  $limit: Int!
  $skipSelected: Boolean!
) {
  scopedUsers(orderBy: [{email: ASC}], scope: $scope, filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {
    items {
      id
      entityId
      email
      fullName
    }
  }
}
`}}})(),fe.hash=`815b67872c936dc2c18dc7bfc9d63fcd`})))()}var pe;function w(){return(w=e((()=>{pe=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`filter`},t={defaultValue:null,kind:`LocalArgument`,name:`limit`},n={defaultValue:null,kind:`LocalArgument`,name:`offset`},r={defaultValue:null,kind:`LocalArgument`,name:`orderBy`},i={defaultValue:null,kind:`LocalArgument`,name:`scope`},a=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`offset`,variableName:`offset`},{kind:`Variable`,name:`orderBy`,variableName:`orderBy`},{kind:`Variable`,name:`scope`,variableName:`scope`}],concreteType:`UserPage`,kind:`LinkedField`,name:`scopedUsers`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},{alias:null,args:null,concreteType:`User`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:[e,t,n,r,i],kind:`Fragment`,metadata:null,name:`BAIScopedUserSelectPaginatedQuery`,selections:a,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[i,n,t,e,r],kind:`Operation`,name:`BAIScopedUserSelectPaginatedQuery`,selections:a},params:{cacheID:`02d25c5eca3c007c48510eb33ad84dc0`,id:null,metadata:{},name:`BAIScopedUserSelectPaginatedQuery`,operationKind:`query`,text:`query BAIScopedUserSelectPaginatedQuery(
  $scope: UserScope!
  $offset: Int!
  $limit: Int!
  $filter: ScopedUserFilter
  $orderBy: [UserOrderBy!]
) {
  scopedUsers(scope: $scope, offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {
    totalCount
    items {
      id
      entityId
      email
      fullName
    }
  }
}
`}}})(),pe.hash=`941401075918e150eae5e63aa1279b70`})))()}function me(e){return e.scopedUsers}function he(e){return e.value}var ge,T,_e,ve,ye,be,E;function D(){return(D=e((()=>{C(),w(),ge=p(),h(),_(),o(),f(),v(),le(),i(),n(),l(),u(),s(),S(),T=t(),_e=m(),ve=d(),ye=10,be=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,E=e=>{"use memo";let t=(0,ge.c)(53),n,i,o,s,l,u,d,f,p;t[0]===e?(n=t[1],i=t[2],o=t[3],s=t[4],l=t[5],u=t[6],d=t[7],f=t[8],p=t[9]):({scope:s,allowCustomSelect:u,filter:n,excludeInactive:d,valuePropName:f,multiple:p,isLoading:i,ref:o,...l}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=o,t[4]=s,t[5]=l,t[6]=u,t[7]=d,t[8]=f,t[9]=p);let ae=u!==void 0&&u,oe=d!==void 0&&d,m=f===void 0?`email`:f,h=p!==void 0&&p,{t:_}=ie(),v;t[10]===Symbol.for(`react.memo_cache_sentinel`)?(v={valuePropName:`value`,trigger:`onChange`},t[10]=v):v=t[10];let[le,y]=ee(l,v),b;t[11]===Symbol.for(`react.memo_cache_sentinel`)?(b={valuePropName:`open`,trigger:`onOpenChange`,defaultValuePropName:`defaultOpen`},t[11]=b):b=t[11];let[x,S]=ee(l,b),C=(0,T.useDeferredValue)(x),[w,E]=(0,T.useState)(``),D=se(w),[xe,O]=(0,T.useTransition)(),[Se,k]=te(),A=(0,T.useDeferredValue)(Se),j,M;t[12]===k?(j=t[13],M=t[14]):(j=()=>({refetch:()=>{O(()=>{k()})}}),M=[k,O],t[12]=k,t[13]=j,t[14]=M),(0,T.useImperativeHandle)(o,j,M);let N=g([oe?{isActive:!0}:null,n]),P=(0,T.useDeferredValue)(le),F;t[15]===P?F=t[16]:(F=P??[],t[15]=P,t[16]=F);let I=a(r(F)),L=m===`id`&&I.length>0,R=L?`store-or-network`:`store-only`,z;t[17]!==A||t[18]!==R?(z={fetchPolicy:R,fetchKey:A},t[17]=A,t[18]=R,t[19]=z):z=t[19];let B=(0,_e.useLazyLoadQuery)(fe,{scope:s,selectedFilter:L?g([{entityId:{in:I}},N]):null,limit:Math.max(I.length,1),skipSelected:!L},z),V;t[20]===Symbol.for(`react.memo_cache_sentinel`)?(V={limit:ye},t[20]=V):V=t[20];let H=C?`network-only`:`store-only`,U;t[21]!==A||t[22]!==H?(U={fetchPolicy:H,fetchKey:A},t[21]=A,t[22]=H,t[23]=U):U=t[23];let W;t[24]===Symbol.for(`react.memo_cache_sentinel`)?(W={getPage:me},t[24]=W):W=t[24];let{paginationData:G,result:Ce,loadNext:we,isLoadingNext:Te}=ce(pe,V,{scope:s,filter:g([N,D?{email:{iContains:D}}:null]),orderBy:[{email:`ASC`}]},U,W),K;t[25]===m?K=t[26]:(K=e=>{if(e)return m===`id`?e.entityId:e.email??void 0},t[25]=m,t[26]=K);let q=K,J;t[27]===q?J=t[28]:(J=e=>{let t=q(e);return t?{value:t,label:e?.email??t,description:e?.fullName??void 0}:null},t[27]=q,t[28]=J);let Ee=a(c(G,J)),Y=D.trim(),X=ae&&m===`email`&&be.test(Y)&&!re(Ee,e=>e.value.toLowerCase()===Y.toLowerCase())?{value:Y,label:Y,description:_(`comp:BAIScopedUserSelect.InviteByEmail`),icon:(0,ve.jsx)(de,{size:`1em`})}:null,De;bb0:{let e;t[29]===q?e=t[30]:(e=e=>{let t=q(e);return t?[t,e.email]:null},t[29]=q,t[30]=e);let n=new Map(a(c(B.scopedUsers?.items,e))),r=c(I,e=>({label:n.get(e)??e,value:e}));if(h){De=r;break bb0}De=r[0]??null}let Oe=De,ke=ue,Z;t[31]===_?Z=t[32]:(Z=_(`comp:BAIUserSelect.SelectUser`),t[31]=_,t[32]=Z);let Ae=i||!!x&&!C||le!==P||w!==D||xe,je=Ce.scopedUsers?.totalCount,Me=X?[...Ee,X]:Ee,Q;t[33]!==X||t[34]!==q||t[35]!==h||t[36]!==G||t[37]!==y?(Q=e=>{let t=a(r(e??[])),n=c(t,he),i=c(t,e=>{let t=ne(G,t=>q(t)===e.value);return t?{...e,userId:t.entityId}:X&&e.value===X.value?{...e,isCustom:!0}:e});y(h?n:n[0],h?i:i[0]),h||E(``)},t[33]=X,t[34]=q,t[35]=h,t[36]=G,t[37]=y,t[38]=Q):Q=t[38];let $;return t[39]!==ke||t[40]!==Te||t[41]!==Oe||t[42]!==we||t[43]!==h||t[44]!==w||t[45]!==l||t[46]!==S||t[47]!==Z||t[48]!==Ae||t[49]!==je||t[50]!==Me||t[51]!==Q?($=(0,ve.jsx)(ke,{placeholder:Z,...l,multiple:h,isLoading:Ae,isLoadingNext:Te,total:je,options:Me,value:Oe,onChange:Q,searchValue:w,onSearch:E,onOpenChange:S,endReached:we}),t[39]=ke,t[40]=Te,t[41]=Oe,t[42]=we,t[43]=h,t[44]=w,t[45]=l,t[46]=S,t[47]=Z,t[48]=Ae,t[49]=je,t[50]=Me,t[51]=Q,t[52]=$):$=t[52],$}})))()}var xe,O,Se,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W;function G(){return(G=e((()=>{y(),D(),xe=t(),O=d(),Se={title:`Fragments/BAIScopedUserSelect`,component:E,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIScopedUserSelect** — the user picker for admin and project-admin forms (ADR 0012). Built on `BAIComplexSelect`, paged through `scopedUsers`.\n\n- `scope` (required): the `UserScope` input. Admin pages pass the current domain from `useCurrentDomain()`; a project-admin page passes `{ projectIds: [projectId] }`.\n- `valuePropName`: `'email'` (default) or `'id'` — which field is the plain-key value. Only `'id'` runs the `uuid in` label-resolution query; with emails the key already is the label.\n- `filter` / `excludeInactive`: composed into a `ScopedUserFilter` through the schema's `AND` combinator, together with the debounced `email: { iContains }` search.\n\nSee `BAIComplexSelect.stories.tsx` for the underlying popup-body component with static options.\n        "}}},argTypes:{value:{control:!1},onChange:{control:!1},filter:{control:!1},scope:{control:!1},multiple:{control:{type:`boolean`}},excludeInactive:{control:{type:`boolean`}},valuePropName:{control:{type:`select`},options:[`email`,`id`]}}},k=[{id:`VXNlcjox`,entityId:`00000000-0000-4000-8000-000000000001`,email:`admin@example.com`,username:`admin`,fullName:`System Administrator`},{id:`VXNlcjoy`,entityId:`00000000-0000-4000-8000-000000000002`,email:`alice@example.com`,username:`alice`,fullName:`Alice Kim`},{id:`VXNlcjoz`,entityId:`00000000-0000-4000-8000-000000000003`,email:`bob@example.com`,username:`bob`,fullName:`Bob Lee`},{id:`VXNlcjo0`,entityId:`00000000-0000-4000-8000-000000000004`,email:`carol@example.com`,username:`carol`,fullName:`Carol Park`}],A=e=>({totalCount:e.length,items:e}),j={Query:()=>({scopedUsers:A(k)})},M={Query:()=>({scopedUsers:A([])})},N={domainIds:[`5c3b5a9e-0000-4000-8000-0000000000d0`]},P=({scope:e=N,initialValue:t=null,resolvers:n=j,...r})=>{let[i,a]=(0,xe.useState)(t);return(0,O.jsx)(b,{mockResolvers:n,children:(0,O.jsx)(E,{...r,scope:e,value:i,onChange:e=>a(e??null)})})},F={parameters:{docs:{description:{story:"A domain scope, as admin pages build from `useCurrentDomain()`: the users of that domain."}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,defaultOpen:!0})},I={parameters:{docs:{description:{story:`A project scope, as the project-admin session page passes: the members of that project.`}}},render:e=>(0,O.jsx)(P,{...e,label:`Owner`,scope:{projectIds:[`5c3b5a9e-0000-4000-8000-000000000001`]},defaultOpen:!0})},L={name:`Multiple Select`,parameters:{docs:{description:{story:`Multi-selection: the value is an array of keys and the trigger lists the selected emails.`}}},render:e=>(0,O.jsx)(P,{...e,label:`Users`,multiple:!0,initialValue:[`admin@example.com`]})},R={name:`Custom e-mail entry`,parameters:{docs:{description:{story:"`allowCustomSelect` — an e-mail address typed in the search box that no listed user matches is offered as one more option; picking it makes the value that address and `onChange` marks it `isCustom`."}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,allowCustomSelect:!0,defaultOpen:!0})},z={name:`Exclude Inactive Users`,parameters:{docs:{description:{story:"`excludeInactive` composes `status: { equals: ACTIVE }` into the `UserV2Filter`."}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,excludeInactive:!0})},B={name:`ID-valued`,parameters:{docs:{description:{story:'`valuePropName="id"` — the plain-key value is the local user UUID, which is what `partialBulkAssignRoles` and friends take. This is the only mode that runs the `uuid in` label-resolution query.'}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,valuePropName:`id`})},V={parameters:{docs:{description:{story:"Caller-side `isLoading`, which spins the trigger the same way the internal debounce and refetch pending states do."}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,isLoading:!0,isDisabled:!0})},H={parameters:{docs:{description:{story:`No users match the query — the popup shows the shared empty-state text.`}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,resolvers:M,defaultOpen:!0})},U={parameters:{docs:{description:{story:"The error status a form item sets when its `required` rule fails."}}},render:e=>(0,O.jsx)(P,{...e,label:`User`,status:{type:`error`,message:`Please select users.`}})},W=[`DomainScope`,`ProjectMembers`,`Multiple`,`CustomSelect`,`ExcludeInactive`,`IdValued`,`Loading`,`Empty`,`Error`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'A domain scope, as admin pages build from \`useCurrentDomain()\`: the users of that domain.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" defaultOpen />
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'A project scope, as the project-admin session page passes: the members of that project.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Owner" scope={{
    projectIds: ['5c3b5a9e-0000-4000-8000-000000000001']
  }} defaultOpen />
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: 'Multiple Select',
  parameters: {
    docs: {
      description: {
        story: 'Multi-selection: the value is an array of keys and the trigger lists the selected emails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Users" multiple initialValue={['admin@example.com']} />
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'Custom e-mail entry',
  parameters: {
    docs: {
      description: {
        story: '\`allowCustomSelect\` — an e-mail address typed in the search box that no listed user matches is offered as one more option; picking it makes the value that address and \`onChange\` marks it \`isCustom\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" allowCustomSelect defaultOpen />
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: 'Exclude Inactive Users',
  parameters: {
    docs: {
      description: {
        story: '\`excludeInactive\` composes \`status: { equals: ACTIVE }\` into the \`UserV2Filter\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" excludeInactive />
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: 'ID-valued',
  parameters: {
    docs: {
      description: {
        story: '\`valuePropName="id"\` — the plain-key value is the local user UUID, which is what \`partialBulkAssignRoles\` and friends take. This is the only mode that runs the \`uuid in\` label-resolution query.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" valuePropName="id" />
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Caller-side \`isLoading\`, which spins the trigger the same way the internal debounce and refetch pending states do.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" isLoading isDisabled />
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'No users match the query — the popup shows the shared empty-state text.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" resolvers={emptyResolvers} defaultOpen />
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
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
}`,...U.parameters?.docs?.source}}}})))()}G();export{R as CustomSelect,F as DomainScope,H as Empty,U as Error,z as ExcludeInactive,B as IdValued,V as Loading,L as Multiple,I as ProjectMembers,W as __namedExportsOrder,Se as default};