import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./castArray-AZdtGfv6.js";import{n as i,t as a}from"./compact-C9OPbfhP.js";import{m as o,r as s,t as c}from"./hooks-H8_M92Yq.js";import{n as l,t as u}from"./map-BiKmjJiP.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as f}from"./jsx-runtime-MKhVqBIO.js";import{n as ee,t as p}from"./useBAIi18n-C0CS344O.js";import{t as te}from"./react-relay-BQkexfz5.js";import{c as m,v as h}from"./helper-BwwspND3.js";import{i as ne,n as re,r as g,t as _}from"./usePaginatedQuery-CJkCi2vB.js";import{n as v,t as ie}from"./BAIComplexSelect-Dp8DG9Ys.js";import{n as y,t as b}from"./RelayResolver-BB7zflQJ.js";var ae;function x(){return(x=e((()=>{ae=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`limit`},t={defaultValue:null,kind:`LocalArgument`,name:`selectedFilter`},n={defaultValue:null,kind:`LocalArgument`,name:`skipSelected`},r=[{condition:`skipSelected`,kind:`Condition`,passingValue:!1,selections:[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`selectedFilter`},{kind:`Variable`,name:`limit`,variableName:`limit`}],concreteType:`UserV2Connection`,kind:`LinkedField`,name:`adminUsersV2`,plural:!1,selections:[{alias:null,args:null,concreteType:`UserV2Edge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`UserV2`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,concreteType:`UserV2BasicInfo`,kind:`LinkedField`,name:`basicInfo`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}]}];return{fragment:{argumentDefinitions:[e,t,n],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectValueQuery`,selections:r,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[t,e,n],kind:`Operation`,name:`BAIAdminUserV2SelectValueQuery`,selections:r},params:{cacheID:`61cb5dc45fcae42e7aad0e471b20a661`,id:null,metadata:{},name:`BAIAdminUserV2SelectValueQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectValueQuery(
  $selectedFilter: UserV2Filter
  $limit: Int!
  $skipSelected: Boolean!
) {
  adminUsersV2(filter: $selectedFilter, limit: $limit) @skip(if: $skipSelected) {
    edges {
      node {
        id
        entityId
        basicInfo {
          email
        }
      }
    }
  }
}
`}}})(),ae.hash=`d22655746aecaf91c90c662fb52bffde`})))()}var S;function C(){return(C=e((()=>{S=(function(){var e={defaultValue:null,kind:`LocalArgument`,name:`filter`},t={defaultValue:null,kind:`LocalArgument`,name:`limit`},n={defaultValue:null,kind:`LocalArgument`,name:`offset`},r={defaultValue:null,kind:`LocalArgument`,name:`orderBy`},i=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Variable`,name:`offset`,variableName:`offset`},{kind:`Variable`,name:`orderBy`,variableName:`orderBy`}],concreteType:`UserV2Connection`,kind:`LinkedField`,name:`adminUsersV2`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`count`,storageKey:null},{alias:null,args:null,concreteType:`UserV2Edge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`UserV2`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,concreteType:`UserV2BasicInfo`,kind:`LinkedField`,name:`basicInfo`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`username`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`email`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`fullName`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:[e,t,n,r],kind:`Fragment`,metadata:null,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[n,t,e,r],kind:`Operation`,name:`BAIAdminUserV2SelectPaginatedQuery`,selections:i},params:{cacheID:`d964e6db69be3ea4621776141153a22f`,id:null,metadata:{},name:`BAIAdminUserV2SelectPaginatedQuery`,operationKind:`query`,text:`query BAIAdminUserV2SelectPaginatedQuery(
  $offset: Int!
  $limit: Int!
  $filter: UserV2Filter
  $orderBy: [UserV2OrderBy!]
) {
  adminUsersV2(offset: $offset, limit: $limit, filter: $filter, orderBy: $orderBy) {
    count
    edges {
      node {
        id
        entityId
        basicInfo {
          username
          email
          fullName
        }
      }
    }
  }
}
`}}})(),S.hash=`f75c9575eef21ebcd16c8f12a9b15dbe`})))()}function oe(e){return e.adminUsersV2?.count??void 0}function w(e){return e?.node}function se(e){return e.adminUsersV2?.edges?.map(w)}function ce(e){return e?.id}function le(e){return e.value}var ue,T,de,fe,E;function D(){return(D=e((()=>{x(),C(),ue=d(),m(),g(),c(),p(),_(),v(),i(),n(),u(),T=t(),de=te(),fe=f(),E=e=>{let t=(0,ue.c)(50),n,i,c,u,d,f,p;t[0]===e?(n=t[1],i=t[2],c=t[3],u=t[4],d=t[5],f=t[6],p=t[7]):({filter:n,excludeInactive:d,valuePropName:f,multiple:p,isLoading:i,ref:c,...u}=e,t[0]=e,t[1]=n,t[2]=i,t[3]=c,t[4]=u,t[5]=d,t[6]=f,t[7]=p);let te=d!==void 0&&d,m=f===void 0?`email`:f,g=p!==void 0&&p,{t:_}=ee(),v;t[8]===Symbol.for(`react.memo_cache_sentinel`)?(v={valuePropName:`value`,trigger:`onChange`},t[8]=v):v=t[8];let[y,b]=o(u,v),x;t[9]===Symbol.for(`react.memo_cache_sentinel`)?(x={valuePropName:`open`,trigger:`onOpenChange`,defaultValuePropName:`defaultOpen`},t[9]=x):x=t[9];let[C,w]=o(u,x),E=(0,T.useDeferredValue)(C),[D,pe]=(0,T.useState)(``),O=ne(D),[k,A]=(0,T.useTransition)(),[j,M]=s(),N=(0,T.useDeferredValue)(j),P=h([te?{status:{equals:`ACTIVE`}}:null,n]),F=(0,T.useDeferredValue)(y),I;t[10]===F?I=t[11]:(I=F??[],t[10]=F,t[11]=I);let L=a(r(I)),R=m===`id`&&L.length>0,z=R?`store-or-network`:`store-only`,B;t[12]!==N||t[13]!==z?(B={fetchPolicy:z,fetchKey:N},t[12]=N,t[13]=z,t[14]=B):B=t[14];let{adminUsersV2:V}=(0,de.useLazyLoadQuery)(ae,{selectedFilter:R?h([{uuid:{in:L}},P]):null,limit:Math.max(L.length,1),skipSelected:!R},B),H;t[15]===Symbol.for(`react.memo_cache_sentinel`)?(H={limit:10},t[15]=H):H=t[15];let U=E?`network-only`:`store-only`,W;t[16]!==N||t[17]!==U?(W={fetchPolicy:U,fetchKey:N},t[16]=N,t[17]=U,t[18]=W):W=t[18];let G;t[19]===Symbol.for(`react.memo_cache_sentinel`)?(G={getTotal:oe,getItem:se,getId:ce},t[19]=G):G=t[19];let{paginationData:me,result:he,loadNext:ge,isLoadingNext:_e}=re(S,H,{filter:h([P,O?{email:{iContains:O}}:null]),orderBy:[{field:`EMAIL`,direction:`ASC`}]},W,G),K,q;t[20]===M?(K=t[21],q=t[22]):(K=()=>({refetch:()=>{A(()=>{M()})}}),q=[M,A],t[20]=M,t[21]=K,t[22]=q),(0,T.useImperativeHandle)(c,K,q);let J;t[23]===m?J=t[24]:(J=e=>{if(e)return m===`id`?e.entityId:e.basicInfo?.email??void 0},t[23]=m,t[24]=J);let Y=J,X;if(t[25]!==Y||t[26]!==me){let e;t[28]===Y?e=t[29]:(e=e=>{let t=Y(e);return t?{value:t,label:e?.basicInfo?.email??t,description:e?.basicInfo?.fullName??void 0}:null},t[28]=Y,t[29]=e),X=a(l(me,e)),t[25]=Y,t[26]=me,t[27]=X}else X=t[27];let ve=X,ye;bb0:{let e;t[30]===Y?e=t[31]:(e=e=>{let t=Y(e?.node);return t?[t,e?.node?.basicInfo?.email]:null},t[30]=Y,t[31]=e);let n=new Map(a(l(V?.edges,e))),r=l(L,e=>({label:n.get(e)??e,value:e}));if(g){ye=r;break bb0}ye=r[0]??null}let be=ye,Z;t[32]===_?Z=t[33]:(Z=_(`comp:BAIUserSelect.SelectUser`),t[32]=_,t[33]=Z);let xe=i||y!==F||C!==E||D!==O||k,Se=he.adminUsersV2?.count??void 0,Q;t[34]!==g||t[35]!==b?(Q=e=>{let t=a(r(e??[])),n=l(t,le);b(g?n:n[0],g?t:t[0])},t[34]=g,t[35]=b,t[36]=Q):Q=t[36];let $;return t[37]!==_e||t[38]!==be||t[39]!==ge||t[40]!==g||t[41]!==ve||t[42]!==D||t[43]!==u||t[44]!==w||t[45]!==Z||t[46]!==xe||t[47]!==Se||t[48]!==Q?($=(0,fe.jsx)(ie,{placeholder:Z,...u,multiple:g,isLoading:xe,isLoadingNext:_e,total:Se,options:ve,value:be,onChange:Q,searchValue:D,onSearch:pe,onOpenChange:w,endReached:ge}),t[37]=_e,t[38]=be,t[39]=ge,t[40]=g,t[41]=ve,t[42]=D,t[43]=u,t[44]=w,t[45]=Z,t[46]=xe,t[47]=Se,t[48]=Q,t[49]=$):$=t[49],$}})))()}var pe,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H;function U(){return(U=e((()=>{pe=d(),y(),D(),O=t(),k=f(),A={title:`Fragments/BAIAdminUserV2Select`,component:E,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAIAdminUserV2Select** — superadmin-only user picker over `adminUsersV2` (managers >= 26.2.0). Built on `BAIComplexSelect`.\n\n- `valuePropName`: `'email'` (default) or `'id'` — which field is the plain-key value. Only `'id'` runs the `uuid in` label-resolution query; with emails the key already is the label.\n- `filter` / `excludeInactive`: composed into a `UserV2Filter` through the schema's `AND` combinator, together with the debounced `email: { iContains }` search.\n- Pagination is offset mode (`limit`/`offset`) — the V2 connections reject a mix with `first`/`after` at runtime.\n\nSee `BAIComplexSelect.stories.tsx` for the underlying popup-body component with static options.\n        "}}},argTypes:{value:{control:!1},onChange:{control:!1},filter:{control:!1},multiple:{control:{type:`boolean`}},excludeInactive:{control:{type:`boolean`}},valuePropName:{control:{type:`select`},options:[`email`,`id`]}}},j=[{id:`VXNlclYyOjE=`,basicInfo:{username:`admin`,email:`admin@example.com`,fullName:`System Administrator`}},{id:`VXNlclYyOjI=`,basicInfo:{username:`alice`,email:`alice@example.com`,fullName:`Alice Kim`}},{id:`VXNlclYyOjM=`,basicInfo:{username:`bob`,email:`bob@example.com`,fullName:`Bob Lee`}},{id:`VXNlclYyOjQ=`,basicInfo:{username:`carol`,email:`carol@example.com`,fullName:`Carol Park`}}],M={Query:()=>({adminUsersV2:{count:j.length,edges:j.map(e=>({node:e}))}})},N={Query:()=>({adminUsersV2:{count:0,edges:[]}})},P=e=>{let t=(0,pe.c)(11),n,r,i;t[0]===e?(n=t[1],r=t[2],i=t[3]):({initialValue:r,resolvers:i,...n}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i);let a=r===void 0?null:r,o=i===void 0?M:i,[s,c]=(0,O.useState)(a),l;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(l=e=>c(e??null),t[4]=l):l=t[4];let u;t[5]!==n||t[6]!==s?(u=(0,k.jsx)(E,{...n,value:s,onChange:l}),t[5]=n,t[6]=s,t[7]=u):u=t[7];let d;return t[8]!==o||t[9]!==u?(d=(0,k.jsx)(b,{mockResolvers:o,children:u}),t[8]=o,t[9]=u,t[10]=d):d=t[10],d},F={name:`Single Select`,parameters:{docs:{description:{story:'Single user select, `valuePropName="email"` (default).'}}},render:e=>(0,k.jsx)(P,{...e,label:`User`})},I={name:`Multiple Select`,parameters:{docs:{description:{story:`Multi-selection: the value is an array of keys and the trigger lists the selected emails.`}}},render:e=>(0,k.jsx)(P,{...e,label:`Users`,multiple:!0,initialValue:[`admin@example.com`]})},L={name:`Exclude Inactive Users`,parameters:{docs:{description:{story:"`excludeInactive` composes `status: { equals: ACTIVE }` into the `UserV2Filter`."}}},render:e=>(0,k.jsx)(P,{...e,label:`User`,excludeInactive:!0})},R={name:`ID-valued`,parameters:{docs:{description:{story:'`valuePropName="id"` — the plain-key value is the local user UUID, which is what `partialBulkAssignRoles` and friends take. This is the only mode that runs the `uuid in` label-resolution query.'}}},render:e=>(0,k.jsx)(P,{...e,label:`User`,valuePropName:`id`})},z={parameters:{docs:{description:{story:"Caller-side `isLoading`, which spins the trigger the same way the internal debounce and refetch pending states do."}}},render:e=>(0,k.jsx)(P,{...e,label:`User`,isLoading:!0,isDisabled:!0})},B={parameters:{docs:{description:{story:`No users match the query — the popup shows the shared empty-state text.`}}},render:e=>(0,k.jsx)(P,{...e,label:`User`,resolvers:N,defaultOpen:!0})},V={parameters:{docs:{description:{story:"The error status a form item sets when its `required` rule fails."}}},render:e=>(0,k.jsx)(P,{...e,label:`User`,status:{type:`error`,message:`Please select users.`}})},H=[`Basic`,`Multiple`,`ExcludeInactive`,`IdValued`,`Loading`,`Empty`,`Error`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'Single Select',
  parameters: {
    docs: {
      description: {
        story: 'Single user select, \`valuePropName="email"\` (default).'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" />
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'Multiple Select',
  parameters: {
    docs: {
      description: {
        story: 'Multi-selection: the value is an array of keys and the trigger lists the selected emails.'
      }
    }
  },
  render: args => <Sandbox {...args} label="Users" multiple initialValue={['admin@example.com']} />
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: 'Exclude Inactive Users',
  parameters: {
    docs: {
      description: {
        story: '\`excludeInactive\` composes \`status: { equals: ACTIVE }\` into the \`UserV2Filter\`.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" excludeInactive />
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'ID-valued',
  parameters: {
    docs: {
      description: {
        story: '\`valuePropName="id"\` — the plain-key value is the local user UUID, which is what \`partialBulkAssignRoles\` and friends take. This is the only mode that runs the \`uuid in\` label-resolution query.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" valuePropName="id" />
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Caller-side \`isLoading\`, which spins the trigger the same way the internal debounce and refetch pending states do.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" isLoading isDisabled />
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'No users match the query — the popup shows the shared empty-state text.'
      }
    }
  },
  render: args => <Sandbox {...args} label="User" resolvers={emptyResolvers} defaultOpen />
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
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
}`,...V.parameters?.docs?.source}}}})))()}U();export{F as Basic,B as Empty,V as Error,L as ExcludeInactive,R as IdValued,z as Loading,I as Multiple,H as __namedExportsOrder,A as default};