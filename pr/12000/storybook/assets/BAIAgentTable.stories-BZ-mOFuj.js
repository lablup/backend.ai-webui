import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{i as r,n as i,r as a,t as o}from"./toFinite-h-2-9ZQn.js";import{A as s,j as c,t as l}from"./hooks-CKvB7NDJ.js";import{n as u,t as d}from"./find-BDy-bsvW.js";import{n as f,t as p}from"./map-CLZMgxwS.js";import{n as m,t as h}from"./includes-DMTgV4pD.js";import{n as g,t as _}from"./some-DkjZXzzg.js";import{a as v,i as y,n as b,o as ee,r as te,s as ne}from"./BAIResourceNumberWithIcon-DNGuvIIs.js";import{t as re}from"./jsx-runtime-MKhVqBIO.js";import{n as ie,t as ae}from"./useBAIi18n-DgfIp0N6.js";import{t as oe}from"./dayjs.min-D7GtMU8l.js";import{t as se}from"./compiler-runtime-DU4U6aph.js";import{n as ce,t as le}from"./createLucideIcon-BXqG86fR.js";import{n as ue,t as de}from"./circle-minus-CdUI-zfO.js";import{d as fe,l as pe}from"./touchPresentation-D4qcB20E.js";import{n as me,t as x}from"./Text-DKZuxPRX.js";import{n as he}from"./useBAILogger-C9MQc0cV.js";import{o as ge,s as _e}from"./iframe-BCO-UYVS.js";import{n as ve,t as S}from"./BAIFlex-DnaoYTJ1.js";import{n as ye,t as be}from"./BAIAlertIconWithTooltip-CcrZL0Zt.js";import{t as xe}from"./react-relay-CDKBZFrB.js";import{t as Se}from"./astryxTagVariant-CWaLtoVr.js";import{f as C,n as Ce,s as we}from"./helper-CNJxWha7.js";import{n as Te,t as Ee}from"./Badge-DFpx1nie.js";import{n as De,t as w}from"./BAIButton-B6YBuFn6.js";import{n as Oe,t as T}from"./Token-mUWEMyHz.js";import{n as ke,t as E}from"./BAIDoubleBadge-DrhhYK0y.js";import{n as Ae,t as je}from"./BAIDoubleToken-DMRghsKD.js";import{n as Me,t as Ne}from"./BAILink-BGewEGjO.js";import{n as Pe,t as Fe}from"./BAIIntervalView-DnMWxtKa.js";import{n as Ie,t as Le}from"./BAIProgressWithLabel-D_HbsNfc.js";import{n as Re,t as ze}from"./BAITable-DQwFMnuL.js";import{n as Be,o as Ve,r as D,t as He}from"./storybook-mock-utils-BqLAdkd_.js";import{n as Ue,t as O}from"./RelayResolver-BK8h-MjU.js";var k,We;function Ge(){return(Ge=t((()=>{ce(),k={name:`circle-check`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`m16 9-5.5 5.5L8 12`,key:`xofnsj`}]],aliases:[`check-circle-2`]},k.node,We=le(k)})))()}function Ke(e=[],t=[]){return e.length!==t.length||e.some((e,n)=>!Object.is(e,t[n]))}var A,qe,j,Je;function Ye(){return(Ye=t((()=>{A=n(),qe=(0,A.createContext)(null),j={didCatch:!1,error:null},Je=class extends A.Component{constructor(e){super(e),this.resetErrorBoundary=this.resetErrorBoundary.bind(this),this.state=j}static getDerivedStateFromError(e){return{didCatch:!0,error:e}}resetErrorBoundary(...e){let{error:t}=this.state;t!==null&&(this.props.onReset?.({args:e,reason:`imperative-api`}),this.setState(j))}componentDidCatch(e,t){this.props.onError?.(e,t)}componentDidUpdate(e,t){let{didCatch:n}=this.state,{resetKeys:r}=this.props;n&&t.error!==null&&Ke(e.resetKeys,r)&&(this.props.onReset?.({next:r,prev:e.resetKeys,reason:`keys`}),this.setState(j))}render(){let{children:e,fallbackRender:t,FallbackComponent:n,fallback:r}=this.props,{didCatch:i,error:a}=this.state,o=e;if(i){let e={error:a,resetErrorBoundary:this.resetErrorBoundary};if(typeof t==`function`)o=t(e);else if(n)o=(0,A.createElement)(n,e);else if(r!==void 0)o=r;else throw a}return(0,A.createElement)(qe.Provider,{value:{didCatch:i,error:a,resetErrorBoundary:this.resetErrorBoundary}},o)}}})))()}var M;function Xe(){return(Xe=t((()=>{M=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIAgentTableFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},e,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[e],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null}],storageKey:null}],type:`Agent`,abstractKey:null}})(),M.hash=`4dc832f96ff5e297f42c397202784f4e`})))()}function Ze(e){return e.slotName===`cuda.shares`}function Qe(e,t){return(0,F.jsx)(R,{resetKeys:[t?.resources],children:(0,F.jsx)(rt,{resources:t.resources})})}function $e(e,t){return(0,F.jsx)(x,{children:t?.resourceGroup?.name??t?.resourceGroupId})}function et(e,t){return(0,F.jsx)(R,{resetKeys:[e,t?.computePlugins,t?.resources],children:(0,F.jsx)(it,{value:e,record:t})})}function tt(e){return e.id}var N,P,nt,F,I,L,R,rt,it,z;function at(){return(at=t((()=>{Xe(),N=se(),we(),l(),ae(),ye(),ke(),Ae(),ve(),Pe(),Me(),Ie(),te(),Re(),y(),s(),Te(),me(),Oe(),pe(),P=e(oe(),1),m(),a(),o(),p(),u(),_(),Ge(),ue(),Ye(),nt=xe(),F=re(),I=[`name`,`firstContactAt`],[...I,...I.map(e=>`-${e}`)],L=e=>h(I,e),R=e=>{"use memo";let t=(0,N.c)(12),n,r;t[0]===e?(n=t[1],r=t[2]):({children:n,...r}=e,t[0]=e,t[1]=n,t[2]=r);let{t:i}=ie(),{logger:a}=he(),o;t[3]===a?o=t[4]:(o=(e,t)=>a.error(`[BAIAgentTable] Cell render failed:`,e,t.componentStack),t[3]=a,t[4]=o);let s;t[5]===i?s=t[6]:(s=()=>(0,F.jsx)(be,{type:`error`,title:i(`comp:AgentTable.FailedToLoadCellData`)}),t[5]=i,t[6]=s);let c;return t[7]!==n||t[8]!==r||t[9]!==o||t[10]!==s?(c=(0,F.jsx)(Je,{onError:o,fallbackRender:s,...r,children:n}),t[7]=n,t[8]=r,t[9]=o,t[10]=s,t[11]=c):c=t[11],c},rt=e=>{"use memo";let t=(0,N.c)(9),{resources:n}=e,{token:a}=fe(),{mergedResourceSlots:o}=v(),s;if(t[0]!==o||t[1]!==n||t[2]!==a){let e;t[4]!==o||t[5]!==a?(e=e=>{let t=e.slotName,n=r(e.capacity),s=r(e.used);if(!n)return null;let c=i(s/n*100),l=t===`mem`?`${Ce(e.used,`g`,0)?.numberFixed??0}`:C(e.used,t===`cpu`?0:2),u=t===`mem`?`${Ce(e.capacity,`g`,0)?.numberFixed??0}`:C(e.capacity,t===`cpu`?0:2);return(0,F.jsxs)(S,{justify:`between`,style:{width:`100%`},gap:`xs`,children:[(0,F.jsxs)(S,{gap:`xxs`,children:[(0,F.jsx)(b,{type:t}),(0,F.jsxs)(x,{children:[l,`\xA0/\xA0`,u]}),(0,F.jsx)(x,{color:`secondary`,style:{fontSize:a(`--spacing-2`)},children:t===`mem`?`GiB`:o[t]?.display_unit})]}),(0,F.jsx)(Le,{percent:c,strokeColor:a(c>80?`--color-error`:`--color-success`),width:120,valueLabel:C(c,1)+` %`})]},t)},t[4]=o,t[5]=a,t[6]=e):e=t[6],s=f(n,e),t[0]=o,t[1]=n,t[2]=a,t[3]=s}else s=t[3];let c;return t[7]===s?c=t[8]:(c=(0,F.jsx)(S,{direction:`column`,gap:`xxs`,children:s}),t[7]=s,t[8]=c),c},it=e=>{"use memo";let t=(0,N.c)(19),{value:n,record:r}=e,i;if(t[0]!==r?.computePlugins){let e=d(r?.computePlugins,{pluginName:`cuda`});i=e?JSON.parse(e.value||`{}`):null,t[0]=r?.computePlugins,t[1]=i}else i=t[1];let a=i,o;t[2]===r?.resources?o=t[3]:(o=g(r?.resources,Ze),t[2]=r?.resources,t[3]=o);let s=o,c;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(c={label:`Agent`},t[4]=c):c=t[4];let l=r?.version||``,u;t[5]===n?u=t[6]:(u=Se(`agent`,n),t[5]=n,t[6]=u);let f;t[7]!==l||t[8]!==u?(f=(0,F.jsx)(E,{values:[c,{label:l,variant:u}]}),t[7]=l,t[8]=u,t[9]=f):f=t[9];let p;t[10]===n?p=t[11]:(p=n&&n!==`ALIVE`?(0,F.jsx)(Ee,{variant:Se(`agent`,n),label:n}):null,t[10]=n,t[11]=p);let m;t[12]!==s||t[13]!==a?(m=a?(0,F.jsxs)(F.Fragment,{children:[a.cuda_version?(0,F.jsx)(je,{values:[{label:`CUDA`},{label:a.cuda_version,color:`green`}]}):(0,F.jsx)(T,{color:`green`,label:`CUDA Disabled`}),(0,F.jsx)(je,{values:[{label:`CUDA Plugin`},{label:a.version??``,color:`blue`}]}),s?(0,F.jsx)(T,{color:`blue`,label:`Fractional GPU™`}):null]}):null,t[12]=s,t[13]=a,t[14]=m):m=t[14];let h;return t[15]!==f||t[16]!==p||t[17]!==m?(h=(0,F.jsxs)(S,{direction:`column`,gap:`xxs`,align:`start`,children:[f,p,m]}),t[15]=f,t[16]=p,t[17]=m,t[18]=h):h=t[18],h},z=e=>{"use memo";let t=(0,N.c)(36),n,r,i,a,o,s;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4],o=t[5],s=t[6]):({agentsFragment:n,onClickAgentName:o,onChangeOrder:a,customizeColumns:r,lostAtByAgentId:i,...s}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a,t[5]=o,t[6]=s);let{t:l}=ie(),{token:u}=fe(),d=c(),f=(0,nt.useFragment)(M,n),p;t[7]===l?p=t[8]:(p=l(`comp:AgentTable.Endpoint`),t[7]=l,t[8]=p);let m;t[9]===p?m=t[10]:(m=(0,F.jsxs)(F.Fragment,{children:[`ID / `,p]}),t[9]=p,t[10]=m);let h;t[11]===o?h=t[12]:(h=(e,t)=>(0,F.jsxs)(S,{direction:`column`,align:`start`,children:[o?(0,F.jsx)(Ne,{type:`hover`,onClick:()=>{o(t)},children:e}):(0,F.jsx)(x,{children:e}),(0,F.jsx)(x,{color:`secondary`,children:t?.addr})]}),t[11]=o,t[12]=h);let g;if(t[13]!==d||t[14]!==r||t[15]!==i||t[16]!==l||t[17]!==m||t[18]!==h||t[19]!==u){let e;t[21]!==d||t[22]!==l?(e=(e,t)=>(0,F.jsxs)(S,{direction:`column`,align:`start`,children:[(0,F.jsx)(x,{children:e?(0,P.default)(e).format(`ll LTS`):`-`}),e&&t?.status===`ALIVE`&&(0,F.jsx)(Fe,{callback:()=>d.utils.elapsedTime(e,Date.now()),delay:1e3,render:e=>(0,F.jsx)(E,{values:[{label:l(`comp:AgentTable.Running`)},{label:e}]})})]}),t[21]=d,t[22]=l,t[23]=e):e=t[23];let n;t[24]===i?n=t[25]:(n=(e,t)=>{let n=i?.[t.entityId];return(0,F.jsx)(x,{children:n?(0,P.default)(n).format(`ll LTS`):`-`})},t[24]=i,t[25]=n);let a;t[26]===u?a=t[27]:(a=e=>(0,F.jsx)(S,{justify:`center`,children:e===!0?(0,F.jsx)(We,{style:{color:u(`--color-success`),fontSize:u(`--font-size-xl`)},size:`1em`}):(0,F.jsx)(de,{style:{color:u(`--color-text-disabled`),fontSize:u(`--font-size-xl`)},size:`1em`})}),t[26]=u,t[27]=a);let o=[{title:m,key:`name`,dataIndex:`name`,fixed:`left`,render:h,sorter:L(`name`)},{title:l(`comp:AgentTable.Region`),key:`region`,dataIndex:`region`},{title:l(`comp:AgentTable.Architecture`),key:`architecture`,dataIndex:`architecture`},{title:l(`comp:AgentTable.Version`),key:`version`,dataIndex:`version`,defaultHidden:!0},{title:l(`comp:AgentTable.Starts`),key:`firstContactAt`,dataIndex:`firstContactAt`,render:e,sorter:L(`firstContactAt`)},{title:l(`comp:AgentTable.LostAt`),key:`lostAt`,defaultHidden:!0,render:n},{title:l(`comp:AgentTable.Allocation`),key:`allocation`,render:Qe},{title:l(`comp:AgentTable.ResourceGroup`),key:`resourceGroup`,render:$e},{title:l(`comp:AgentTable.Status`),key:`status`,dataIndex:`status`,render:et},{title:l(`comp:AgentTable.Schedulable`),key:`schedulable`,dataIndex:`schedulable`,render:a}];g=r?r(o):o,t[13]=d,t[14]=r,t[15]=i,t[16]=l,t[17]=m,t[18]=h,t[19]=u,t[20]=g}else g=t[20];let _=g,v;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(v={x:`max-content`},t[28]=v):v=t[28];let y;t[29]===a?y=t[30]:(y=e=>{a?.(e||null)},t[29]=a,t[30]=y);let b;return t[31]!==f||t[32]!==_||t[33]!==y||t[34]!==s?(b=(0,F.jsx)(ze,{scroll:v,...s,rowKey:tt,dataSource:f,columns:_,onChangeOrder:y}),t[31]=f,t[32]=_,t[33]=y,t[34]=s,t[35]=b):b=t[35],b}})))()}var B;function ot(){return(ot=t((()=>{B=(function(){var e=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{args:null,kind:`FragmentSpread`,name:`BAIAgentTableFragment`}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},r,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[r,t],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null},t],storageKey:null}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}]},params:{cacheID:`10a98973979be5500cd162937275aece`,id:null,metadata:{},name:`BAIAgentTableStoriesQuery`,operationKind:`query`,text:`query BAIAgentTableStoriesQuery {
  adminAgents(offset: 0, limit: 100) {
    items {
      id
      ...BAIAgentTableFragment
    }
    totalCount
  }
}

fragment BAIAgentTableFragment on Agent {
  id
  entityId
  name
  addr
  region
  architecture
  firstContactAt
  status
  version
  schedulable
  resourceGroupId
  resourceGroup {
    name
    id
  }
  computePlugins {
    pluginName
    value
  }
  resources {
    slotName
    capacity
    used
    id
  }
}
`}}})(),B.hash=`58a3aa2d7de134608c6c793e14d50252`})))()}var V,st,H,ct,lt,ut,U,W,G,K,q,J,Y,X,Z,Q,dt;function $(){return($=t((()=>{ot(),Ue(),Be(),De(),_e(),ne(),at(),V=n(),st=xe(),H=re(),{mockClientPromise:ct,mockAnonymousClientFactory:lt}=He(),ut={title:`Fragments/BAIAgentTable`,component:z,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIAgentTable** is a specialized table component for displaying Backend.AI agent information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `agentsFragment` | `BAIAgentTableFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickAgentName` | `(agent: AgentInList) => void` | - | Callback when agent name is clicked |\n| `onChangeOrder` | `(order: string \\| undefined) => void` | - | Callback for sorting with typed order values |\n| `lostAtByAgentId` | `Record<string, string \\| null \\| undefined>` | - | Latest lost time keyed by agent `entityId` |\n| `customizeColumns` | `(baseColumns: BAIColumnType[]) => BAIColumnType[]` | - | Function to customize table columns |\n\n## Available Sorter Keys\n- `name`\n- `firstContactAt`\n\nUse with prefix `-` for descending order (e.g., `'-firstContactAt'`).\nThe list is the key set of the v2 `AgentOrderBy` input.\n\n## Pre-configured Columns\n- **ID / Endpoint**: Agent name and address\n- **Region**: Agent region\n- **Architecture**: CPU architecture\n- **Version**: Agent version — `defaultHidden`; the status cell already prints it\n- **Starts**: First contact time and running duration\n- **Lost At**: When the agent was last observed lost — `defaultHidden`; the table reads it from the `lostAtByAgentId` prop\n- **Allocation**: Used and capacity of each resource slot with progress bars\n- **Resource Group**: Resource group name\n- **Status**: Agent status, CUDA version, plugin info\n- **Schedulable**: Whether agent can schedule new sessions\n\nHidden-by-default columns are opt-in through the table's column settings.\n\n## Customizing Columns\n`customizeColumns` receives the base array and its return value is used verbatim.\nMatch entries on `column.key`, never by index — the base list grows, and an index\nslice silently drops whichever column moved into the gap.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{agentsFragment:{control:!1,description:`GraphQL fragment reference for agent data`,table:{type:{summary:`BAIAgentTableFragment$key`}}},onClickAgentName:{action:`agent-name-clicked`,description:`Callback when agent name is clicked`,table:{type:{summary:`(agent: AgentInList) => void`}}},onChangeOrder:{action:`order-changed`,description:`Callback for sorting with typed order values`,table:{type:{summary:`(order: string | undefined) => void`}}},customizeColumns:{control:!1,description:`Function to customize table columns`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=D[n]||D.en;return(0,H.jsx)(ge,{locale:r,clientPromise:ct,anonymousClientFactory:lt,children:(0,H.jsx)(ee,{deviceMetaData:Ve,children:(0,H.jsx)(e,{})})})}]},U=({onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i})=>{let{adminAgents:a}=(0,st.useLazyLoadQuery)(B,{});return(0,H.jsx)(z,{agentsFragment:a.items,onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i,pagination:{total:a.totalCount,pageSize:10}})},W=(e,t={})=>({id:btoa(`Agent:00000000-0000-0000-0000-00000000000${e}`),entityId:`00000000-0000-0000-0000-00000000000${e}`,name:`agent-00${e}`,addr:`192.168.1.${100+e}:6001`,region:e%2==0?`us-west-2`:`us-east-1`,architecture:`x86_64`,firstContactAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),resources:[{slotName:`cpu`,capacity:`16`,used:`4`},{slotName:`mem`,capacity:`34359738368`,used:`8589934592`},{slotName:`cuda.device`,capacity:`2`,used:`1`},{slotName:`cuda.shares`,capacity:`2.0`,used:`0.5`}],status:`ALIVE`,resourceGroupId:`00000000-0000-0000-0000-0000000000aa`,resourceGroup:{name:`default`},computePlugins:[{pluginName:`cuda`,value:JSON.stringify({version:`12.0.1`,cuda_version:`12.0`})}],version:`24.03.0`,schedulable:!0,...t}),G=e=>({adminAgents:{items:e,totalCount:e.length}}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic agent table displaying multiple agents with their resource allocations, utilization, and status.`}}},render:e=>(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1),W(2,{status:`TERMINATED`}),W(3),W(4,{schedulable:!1}),W(5)])},children:(0,H.jsx)(U,{...e})})},q={name:`ClickableAgentNames`,parameters:{docs:{description:{story:`Demonstrates clickable agent names. Click on any agent ID to trigger the callback.`}}},render:()=>{let[e,t]=(0,V.useState)(null);return(0,H.jsxs)(`div`,{children:[(0,H.jsxs)(`div`,{style:{marginBottom:16},children:[(0,H.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1),W(2),W(3)])},children:(0,H.jsx)(U,{onClickAgentName:e=>{t(e)}})})]})}},J={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column at the beginning of the table.`}}},render:()=>(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1),W(2),W(3)])},children:(0,H.jsx)(U,{customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,t)=>(0,H.jsx)(w,{size:`small`,onClick:()=>alert(`Managing agent: ${t.name}`),children:`Manage`})},...e]})})},Y={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the agent table in a loading state with reduced opacity.`}}},render:()=>(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1),W(2)])},children:(0,H.jsx)(U,{loading:!0})})},X={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the agent table when no agents are available.`}}},render:()=>(0,H.jsx)(O,{mockResolvers:{Query:()=>G([])},children:(0,H.jsx)(U,{})})},Z={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays agents with different statuses to show how the table renders each state.`}}},render:()=>(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1,{status:`ALIVE`,schedulable:!0}),W(2,{status:`TERMINATED`,schedulable:!1}),W(3,{status:`ALIVE`,schedulable:!1}),W(4,{status:`LOST`,schedulable:!1})])},children:(0,H.jsx)(U,{})})},Q={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.`}}},render:()=>{let[e,t]=(0,V.useState)(null),[n,r]=(0,V.useState)(`-firstContactAt`);return(0,H.jsxs)(`div`,{children:[(0,H.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,H.jsxs)(`div`,{children:[(0,H.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,H.jsxs)(`div`,{children:[(0,H.jsx)(`strong`,{children:`Sort Order:`}),` `,n||`None`]})]}),(0,H.jsx)(O,{mockResolvers:{Query:()=>G([W(1),W(2,{status:`TERMINATED`}),W(3),W(4,{schedulable:!1}),W(5),W(6)])},children:(0,H.jsx)(U,{order:n,onClickAgentName:e=>t(e),onChangeOrder:e=>r(e),customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,n)=>(0,H.jsx)(w,{size:`small`,type:`link`,onClick:()=>t(n),children:`Select`})},...e]})})]})}},dt=[`Default`,`WithClickableAgentNames`,`WithCustomColumns`,`Loading`,`Empty`,`DifferentStatuses`,`RealWorldExample`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic agent table displaying multiple agents with their resource allocations, utilization, and status.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2, {
      status: 'TERMINATED'
    }), generateMockAgent(3), generateMockAgent(4, {
      schedulable: false
    }), generateMockAgent(5)])
  }}>
      <QueryResolver {...args} />
    </RelayResolver>
}`,...K.parameters?.docs?.source},description:{story:`Basic agent table with mock data showing various agent states and configurations.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'ClickableAgentNames',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates clickable agent names. Click on any agent ID to trigger the callback.'
      }
    }
  },
  render: () => {
    const [selectedAgent, setSelectedAgent] = useState<AgentInList | null>(null);
    return <div>
        <div style={{
        marginBottom: 16
      }}>
          <strong>Selected Agent:</strong>{' '}
          {selectedAgent ? selectedAgent.name : 'None'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2), generateMockAgent(3)])
      }}>
          <QueryResolver onClickAgentName={agent => {
          setSelectedAgent(agent);
        }} />
        </RelayResolver>
      </div>;
  }
}`,...q.parameters?.docs?.source},description:{story:`Agent table with clickable agent names. Click on any agent ID to see the callback in action.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: 'CustomColumns',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates column customization by adding an actions column at the beginning of the table.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2), generateMockAgent(3)])
  }}>
      <QueryResolver customizeColumns={baseColumns => [{
      key: 'actions',
      title: 'Actions',
      fixed: 'left',
      width: 100,
      render: (_value, record) => <BAIButton size="small" onClick={() => alert(\`Managing agent: \${record.name}\`)}>
                Manage
              </BAIButton>
    }, ...baseColumns]} />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:"Agent table with custom column configuration using the `customizeColumns` pattern.",...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: 'LoadingState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the agent table in a loading state with reduced opacity.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2)])
  }}>
      <QueryResolver loading={true} />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Agent table in loading state.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the agent table when no agents are available.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => mockAgents([])
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Agent table with no agents (empty state).`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: 'DifferentStatuses',
  parameters: {
    docs: {
      description: {
        story: 'Displays agents with different statuses to show how the table renders each state.'
      }
    }
  },
  render: () => <RelayResolver mockResolvers={{
    Query: () => mockAgents([generateMockAgent(1, {
      status: 'ALIVE',
      schedulable: true
    }), generateMockAgent(2, {
      status: 'TERMINATED',
      schedulable: false
    }), generateMockAgent(3, {
      status: 'ALIVE',
      schedulable: false
    }), generateMockAgent(4, {
      status: 'LOST',
      schedulable: false
    })])
  }}>
      <QueryResolver />
    </RelayResolver>
}`,...Z.parameters?.docs?.source},description:{story:`Agent table showing different agent statuses (ALIVE, TERMINATED, etc.).`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  name: 'RealWorldUsage',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.'
      }
    }
  },
  render: () => {
    const [selectedAgent, setSelectedAgent] = useState<AgentInList | null>(null);
    const [order, setOrder] = useState<string | undefined>('-firstContactAt');
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5',
        borderRadius: 4
      }}>
          <div>
            <strong>Selected Agent:</strong>{' '}
            {selectedAgent ? selectedAgent.name : 'None'}
          </div>
          <div>
            <strong>Sort Order:</strong> {order || 'None'}
          </div>
        </div>
        <RelayResolver mockResolvers={{
        Query: () => mockAgents([generateMockAgent(1), generateMockAgent(2, {
          status: 'TERMINATED'
        }), generateMockAgent(3), generateMockAgent(4, {
          schedulable: false
        }), generateMockAgent(5), generateMockAgent(6)])
      }}>
          <QueryResolver order={order} onClickAgentName={agent => setSelectedAgent(agent)} onChangeOrder={newOrder => setOrder(newOrder)} customizeColumns={baseColumns => [{
          key: 'actions',
          title: 'Actions',
          fixed: 'left',
          width: 100,
          render: (_value, record) => <BAIButton size="small" type="link" onClick={() => setSelectedAgent(record)}>
                    Select
                  </BAIButton>
        }, ...baseColumns]} />
        </RelayResolver>
      </div>;
  }
}`,...Q.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...Q.parameters?.docs?.description}}}})))()}$();export{K as Default,Z as DifferentStatuses,X as Empty,Y as Loading,Q as RealWorldExample,q as WithClickableAgentNames,J as WithCustomColumns,dt as __namedExportsOrder,ut as default};