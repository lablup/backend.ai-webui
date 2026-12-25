import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./castArray-AZdtGfv6.js";import{n as i,t as a}from"./compact-C9OPbfhP.js";import{m as o,r as ee,t as s}from"./hooks-H8_M92Yq.js";import{n as c,t as te}from"./find-BDy-bsvW.js";import{n as l,t as u}from"./map-BiKmjJiP.js";import{n as d,t as f}from"./some-DkjZXzzg.js";import{t as p}from"./compiler-runtime-DU4U6aph.js";import{t as m}from"./jsx-runtime-MKhVqBIO.js";import{n as ne,t as h}from"./useBAIi18n-C0CS344O.js";import{n as re,t as ie}from"./createLucideIcon-BXqG86fR.js";import{t as g}from"./react-relay-BQkexfz5.js";import{c as _,v as ae}from"./helper-BwwspND3.js";import{i as oe,n as se,r as v,t as y}from"./usePaginatedQuery-CJkCi2vB.js";import{n as ce,t as le}from"./BAIComplexSelect-Dp8DG9Ys.js";import{n as b,t as x}from"./RelayResolver-BB7zflQJ.js";var S,ue;function C(){return(C=e((()=>{re(),S={name:`mail-plus`,size:24,node:[[`path`,{d:`M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8`,key:`12jkf8`}],[`path`,{d:`m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7`,key:`1ocrg3`}],[`path`,{d:`M19 16v6`,key:`tddt3s`}],[`path`,{d:`M16 19h6`,key:`xwg31i`}]]},S.node,ue=ie(S)})))()}var de;function w(){return(w=e((()=>{de=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`limit`},t={defaultValue:null,kind:`LocalArgument`,name:`scope`},n={defaultValue:null,kind:`LocalArgument`,name:`selectedFilter`},r={defaultValue:null,kind:`LocalArgument`,name:`skipSelected`},i=[{condition:`skipSelected`,kind:`Condition`,passingValue:!1,selections:[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`selectedFilter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`scope`,variableName:`scope`}],concreteType:`UserV2Connection`,kind:`LinkedField`,name:`scopedUsersV2`,plural:!1,selections:[{alias:null,args:null,concreteType:`UserV2Edge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`UserV2`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,concreteType:`UserV2BasicInfo`,kind:`LinkedField`,name:`basicInfo`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}]}];return{fragment:{argumentDefinitions:[e,t,n,r],kind:`Fragment`,metadata:null,name:`BAIScopedUserSelectValueQuery`,selections:i,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,n,e,r],kind:`Operation`,name:`BAIScopedUserSelectValueQuery`,selections:i},params:{cacheID:`73f803e1b9de2f6f3006e799975668d7`,id:null,metadata:{},name:`BAIScopedUserSelectValueQuery`,operationKind:`query`,text:`query BAIScopedUserSelectValueQuery(
  $scope: UserScope!
  $selectedFilter: UserV2Filter
  $limit: Int!
  $skipSelected: Boolean!
) {
  scopedUsersV2(scope: $scope, filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {
    edges {
      node {
        id
        entityId
        basicInfo {
          email
          fullName
        }
      }
    }
  }
}
`}}})(),de.hash=`411743b8638ae718f2aaa52604b93e2c`})))()}var fe;function T(){return(T=e((()=>{fe=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`filter`},t={defaultValue:null,kind:`LocalArgument`,name:`limit`},n={defaultValue:null,kind:`LocalArgument`,name:`offset`},r={defaultValue:null,kind:`LocalArgument`,name:`orderBy`},i={defaultValue:null,kind:`LocalArgument`,name:`scope`},a=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`offset`,variableName:`offset`},{kind:`Variable`,name:`orderBy`,variableName:`orderBy`},{kind:`Variable`,name:`scope`,variableName:`scope`}],concreteType:`UserV2Connection`,kind:`LinkedField`,name:`scopedUsersV2`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`count`,storageKey:null},{alias:null,args:null,concreteType:`UserV2Edge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`UserV2`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,concreteType:`UserV2BasicInfo`,kind:`LinkedField`,name:`basicInfo`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:[e,t,n,r,i],kind:`Fragment`,metadata:null,name:`BAIScopedUserSelectPaginatedQuery`,selections:a,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[i,n,t,e,r],kind:`Operation`,name:`BAIScopedUserSelectPaginatedQuery`,selections:a},params:{cacheID:`efde6092b86268c770cd00e780dc0fef`,id:null,metadata:{},name:`BAIScopedUserSelectPaginatedQuery`,operationKind:`query`,text:`query BAIScopedUserSelectPaginatedQuery(
  $scope: UserScope!
  $offset: Int!
  $limit: Int!
  $filter: UserV2Filter
  $orderBy: [UserV2OrderBy!]
) {
  scopedUsersV2(scope: $scope, offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {
    count
    edges {
      node {
        id
        entityId
        basicInfo {
          email
          fullName
        }
      }
    }
  }
}
`}}})(),fe.hash=`9f76fb36f1f0267e95d5c7b6c2bf8a87`})))()}function pe(e){return e.scopedUsersV2?.count??void 0}function me(e){return a(l(e.scopedUsersV2?.edges,`node`))}function he(e){return e?.id}function ge(e){return e.value}var _e,E,ve,ye,be,xe,D;function O(){return(O=e((()=>{w(),T(),_e=p(),_(),v(),s(),h(),y(),ce(),i(),n(),u(),f(),c(),C(),E=t(),ve=g(),ye=m(),be=10,xe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,D=e=>{let t=(0,_e.c)(53),n,i,s,c,u,f,p,m,h;t[0]===e?(n=t[1],i=t[2],s=t[3],c=t[4],u=t[5],f=t[6],p=t[7],m=t[8],h=t[9]):({scope:c,allowCustomSelect:f,filter:n,excludeInactive:p,valuePropName:m,multiple:h,isLoading:i,ref:s,...u}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=s,t[4]=c,t[5]=u,t[6]=f,t[7]=p,t[8]=m,t[9]=h);let re=f!==void 0&&f,ie=p!==void 0&&p,g=m===void 0?`email`:m,_=h!==void 0&&h,{t:v}=ne(),y;t[10]===Symbol.for(`react.memo_cache_sentinel`)?(y={valuePropName:`value`,trigger:`onChange`},t[10]=y):y=t[10];let[ce,b]=o(u,y),x;t[11]===Symbol.for(`react.memo_cache_sentinel`)?(x={valuePropName:`open`,trigger:`onOpenChange`,defaultValuePropName:`defaultOpen`},t[11]=x):x=t[11];let[S,C]=o(u,x),w=(0,E.useDeferredValue)(S),[T,D]=(0,E.useState)(``),O=oe(T),[Se,Ce]=(0,E.useTransition)(),[k,A]=ee(),j=(0,E.useDeferredValue)(k),M,N;t[12]===A?(M=t[13],N=t[14]):(M=()=>({refetch:()=>{Ce(()=>{A()})}}),N=[A,Ce],t[12]=A,t[13]=M,t[14]=N),(0,E.useImperativeHandle)(s,M,N);let P=ae([ie?{status:{equals:`ACTIVE`}}:null,n]),F=(0,E.useDeferredValue)(ce),I;t[15]===F?I=t[16]:(I=F??[],t[15]=F,t[16]=I);let L=a(r(I)),R=g===`id`&&L.length>0,z=R?`store-or-network`:`store-only`,B;t[17]!==j||t[18]!==z?(B={fetchPolicy:z,fetchKey:j},t[17]=j,t[18]=z,t[19]=B):B=t[19];let V=(0,ve.useLazyLoadQuery)(de,{scope:c,selectedFilter:R?ae([{uuid:{in:L}},P]):null,limit:Math.max(L.length,1),skipSelected:!R},B),H;t[20]===Symbol.for(`react.memo_cache_sentinel`)?(H={limit:be},t[20]=H):H=t[20];let U=w?`network-only`:`store-only`,W;t[21]!==j||t[22]!==U?(W={fetchPolicy:U,fetchKey:j},t[21]=j,t[22]=U,t[23]=W):W=t[23];let G;t[24]===Symbol.for(`react.memo_cache_sentinel`)?(G={getTotal:pe,getItem:me,getId:he},t[24]=G):G=t[24];let{paginationData:K,result:we,loadNext:Te,isLoadingNext:Ee}=se(fe,H,{scope:c,filter:ae([P,O?{email:{iContains:O}}:null]),orderBy:[{field:`EMAIL`,direction:`ASC`}]},W,G),q;t[25]===g?q=t[26]:(q=e=>{if(e)return g===`id`?e.entityId:e.basicInfo?.email??void 0},t[25]=g,t[26]=q);let J=q,Y;t[27]===J?Y=t[28]:(Y=e=>{let t=J(e);return t?{value:t,label:e?.basicInfo?.email??t,description:e?.basicInfo?.fullName??void 0}:null},t[27]=J,t[28]=Y);let De=a(l(K,Y)),X=O.trim(),Z=re&&g===`email`&&xe.test(X)&&!d(De,e=>e.value.toLowerCase()===X.toLowerCase())?{value:X,label:X,description:v(`comp:BAIScopedUserSelect.InviteByEmail`),icon:(0,ye.jsx)(ue,{size:`1em`})}:null,Oe;bb0:{let e;t[29]===J?e=t[30]:(e=e=>{let t=J(e?.node);return t?[t,e?.node?.basicInfo?.email]:null},t[29]=J,t[30]=e);let n=new Map(a(l(V.scopedUsersV2?.edges,e))),r=l(L,e=>({label:n.get(e)??e,value:e}));if(_){Oe=r;break bb0}Oe=r[0]??null}let ke=Oe,Ae=le,Q;t[31]===v?Q=t[32]:(Q=v(`comp:BAIUserSelect.SelectUser`),t[31]=v,t[32]=Q);let je=i||!!S&&!w||ce!==F||T!==O||Se,Me=we.scopedUsersV2?.count??void 0,Ne=Z?[...De,Z]:De,$;t[33]!==Z||t[34]!==J||t[35]!==_||t[36]!==K||t[37]!==b?($=e=>{let t=a(r(e??[])),n=l(t,ge),i=l(t,e=>{let t=te(K,t=>J(t)===e.value);return t?{...e,userId:t.entityId}:Z&&e.value===Z.value?{...e,isCustom:!0}:e});b(_?n:n[0],_?i:i[0]),_||D(``)},t[33]=Z,t[34]=J,t[35]=_,t[36]=K,t[37]=b,t[38]=$):$=t[38];let Pe;return t[39]!==Ae||t[40]!==Ee||t[41]!==ke||t[42]!==Te||t[43]!==_||t[44]!==T||t[45]!==u||t[46]!==C||t[47]!==Q||t[48]!==je||t[49]!==Me||t[50]!==Ne||t[51]!==$?(Pe=(0,ye.jsx)(Ae,{placeholder:Q,...u,multiple:_,isLoading:je,isLoadingNext:Ee,total:Me,options:Ne,value:ke,onChange:$,searchValue:T,onSearch:D,onOpenChange:C,endReached:Te}),t[39]=Ae,t[40]=Ee,t[41]=ke,t[42]=Te,t[43]=_,t[44]=T,t[45]=u,t[46]=C,t[47]=Q,t[48]=je,t[49]=Me,t[50]=Ne,t[51]=$,t[52]=Pe):Pe=t[52],Pe}})))()}var Se,Ce,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K;function we(){return(we=e((()=>{Se=p(),b(),O(),Ce=t(),k=m(),A={title:`Fragments/BAIScopedUserSelect`,component:D,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIScopedUserSelect** — the user picker for admin and project-admin forms (ADR 0012). Built on `BAIComplexSelect`, paged through `scopedUsersV2`.\n\n- `scope` (required): the `UserScope` input. Admin pages pass the current domain from `useCurrentDomain()`; a project-admin page passes `{ project: [{ value: projectId }] }`.\n- `valuePropName`: `'email'` (default) or `'id'` — which field is the plain-key value. Only `'id'` runs the `uuid in` label-resolution query; with emails the key already is the label.\n- `filter` / `excludeInactive`: composed into a `UserV2Filter` through the schema's `AND` combinator, together with the debounced `email: { iContains }` search.\n- Needs a manager >= 26.9.0, where `scopedUsersV2` exists.\n\nSee `BAIComplexSelect.stories.tsx` for the underlying popup-body component with static options.\n        "}}},argTypes:{value:{control:!1},onChange:{control:!1},filter:{control:!1},scope:{control:!1},multiple:{control:{type:`boolean`}},excludeInactive:{control:{type:`boolean`}},valuePropName:{control:{type:`select`},options:[`email`,`id`]}}},j=[{id:`VXNlclYyOjE=`,basicInfo:{email:`admin@example.com`,fullName:`System Administrator`}},{id:`VXNlclYyOjI=`,basicInfo:{email:`alice@example.com`,fullName:`Alice Kim`}},{id:`VXNlclYyOjM=`,basicInfo:{email:`bob@example.com`,fullName:`Bob Lee`}},{id:`VXNlclYyOjQ=`,basicInfo:{email:`carol@example.com`,fullName:`Carol Park`}}],M=e=>({count:e.length,edges:e.map(e=>({node:e}))}),N={Query:()=>({scopedUsersV2:M(j)})},P={Query:()=>({scopedUsersV2:M([])})},F={domain:[{value:`5c3b5a9e-0000-4000-8000-0000000000d0`}]},I=e=>{let t=(0,Se.c)(13),n,r,i,a;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4]):({scope:r,initialValue:i,resolvers:a,...n}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a);let o=r===void 0?F:r,ee=i===void 0?null:i,s=a===void 0?N:a,[c,te]=(0,Ce.useState)(ee),l;t[5]===Symbol.for(`react.memo_cache_sentinel`)?(l=e=>te(e??null),t[5]=l):l=t[5];let u;t[6]!==n||t[7]!==o||t[8]!==c?(u=(0,k.jsx)(D,{...n,scope:o,value:c,onChange:l}),t[6]=n,t[7]=o,t[8]=c,t[9]=u):u=t[9];let d;return t[10]!==s||t[11]!==u?(d=(0,k.jsx)(x,{mockResolvers:s,children:u}),t[10]=s,t[11]=u,t[12]=d):d=t[12],d},L={parameters:{docs:{description:{story:"A domain scope, as admin pages build from `useCurrentDomain()`: the users of that domain."}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,defaultOpen:!0})},R={parameters:{docs:{description:{story:`A project scope, as the project-admin session page passes: the members of that project.`}}},render:e=>(0,k.jsx)(I,{...e,label:`Owner`,scope:{project:[{value:`5c3b5a9e-0000-4000-8000-000000000001`}]},defaultOpen:!0})},z={name:`Multiple Select`,parameters:{docs:{description:{story:`Multi-selection: the value is an array of keys and the trigger lists the selected emails.`}}},render:e=>(0,k.jsx)(I,{...e,label:`Users`,multiple:!0,initialValue:[`admin@example.com`]})},B={name:`Custom e-mail entry`,parameters:{docs:{description:{story:"`allowCustomSelect` — an e-mail address typed in the search box that no listed user matches is offered as one more option; picking it makes the value that address and `onChange` marks it `isCustom`."}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,allowCustomSelect:!0,defaultOpen:!0})},V={name:`Exclude Inactive Users`,parameters:{docs:{description:{story:"`excludeInactive` composes `status: { equals: ACTIVE }` into the `UserV2Filter`."}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,excludeInactive:!0})},H={name:`ID-valued`,parameters:{docs:{description:{story:'`valuePropName="id"` — the plain-key value is the local user UUID, which is what `partialBulkAssignRoles` and friends take. This is the only mode that runs the `uuid in` label-resolution query.'}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,valuePropName:`id`})},U={parameters:{docs:{description:{story:"Caller-side `isLoading`, which spins the trigger the same way the internal debounce and refetch pending states do."}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,isLoading:!0,isDisabled:!0})},W={parameters:{docs:{description:{story:`No users match the query — the popup shows the shared empty-state text.`}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,resolvers:P,defaultOpen:!0})},G={parameters:{docs:{description:{story:"The error status a form item sets when its `required` rule fails."}}},render:e=>(0,k.jsx)(I,{...e,label:`User`,status:{type:`error`,message:`Please select users.`}})},K=[`DomainScope`,`ProjectMembers`,`Multiple`,`CustomSelect`,`ExcludeInactive`,`IdValued`,`Loading`,`Empty`,`Error`],L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'A domain scope, as admin pages build from \`useCurrentDomain()\`: the users of that domain.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" defaultOpen />
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'A project scope, as the project-admin session page passes: the members of that project.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Owner" scope={{
    project: [{
      value: '5c3b5a9e-0000-4000-8000-000000000001'
    }]
  }} defaultOpen />
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: 'Multiple Select',
  parameters: {
    docs: {
      description: {
        story: 'Multi-selection: the value is an array of keys and the trigger lists the selected emails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Users" multiple initialValue={['admin@example.com']} />
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: 'Custom e-mail entry',
  parameters: {
    docs: {
      description: {
        story: '\`allowCustomSelect\` — an e-mail address typed in the search box that no listed user matches is offered as one more option; picking it makes the value that address and \`onChange\` marks it \`isCustom\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" allowCustomSelect defaultOpen />
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: 'Exclude Inactive Users',
  parameters: {
    docs: {
      description: {
        story: '\`excludeInactive\` composes \`status: { equals: ACTIVE }\` into the \`UserV2Filter\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" excludeInactive />
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  name: 'ID-valued',
  parameters: {
    docs: {
      description: {
        story: '\`valuePropName="id"\` — the plain-key value is the local user UUID, which is what \`partialBulkAssignRoles\` and friends take. This is the only mode that runs the \`uuid in\` label-resolution query.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" valuePropName="id" />
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Caller-side \`isLoading\`, which spins the trigger the same way the internal debounce and refetch pending states do.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" isLoading isDisabled />
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'No users match the query — the popup shows the shared empty-state text.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" resolvers={emptyResolvers} defaultOpen />
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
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
}`,...G.parameters?.docs?.source}}}})))()}we();export{B as CustomSelect,L as DomainScope,W as Empty,G as Error,V as ExcludeInactive,H as IdValued,U as Loading,z as Multiple,R as ProjectMembers,K as __namedExportsOrder,A as default};