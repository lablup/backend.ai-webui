import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{i as r,n as i,r as a,t as o}from"./toFinite-h-2-9ZQn.js";import{A as s,j as c,t as l}from"./hooks-BvNE2bSd.js";import{n as u,t as d}from"./find-BDy-bsvW.js";import{n as f,t as p}from"./map-CLZMgxwS.js";import{n as m,t as h}from"./includes-DMTgV4pD.js";import{n as g,t as _}from"./some-DkjZXzzg.js";import{a as v,i as y,n as b,o as ee,r as te,s as ne}from"./BAIResourceNumberWithIcon-BisEiujf.js";import{t as x}from"./jsx-runtime-MKhVqBIO.js";import{n as re,t as ie}from"./useBAIi18n-CR2mSYWP.js";import{t as ae}from"./dayjs.min-D7GtMU8l.js";import{t as oe}from"./compiler-runtime-DU4U6aph.js";import{n as se,t as ce}from"./createLucideIcon-BXqG86fR.js";import{n as le,t as ue}from"./circle-minus-CdUI-zfO.js";import{d as de,l as fe}from"./touchPresentation-UAZRau2i.js";import{n as pe,t as S}from"./Text-DIgVxYSn.js";import{n as me}from"./useBAILogger-C9MQc0cV.js";import{o as he,s as ge}from"./iframe-DwGcfVmE.js";import{n as _e,t as C}from"./BAIFlex-DnaoYTJ1.js";import{n as ve,t as ye}from"./BAIAlertIconWithTooltip-DaMR_lIr.js";import{t as be}from"./react-relay-CDKBZFrB.js";import{t as xe}from"./formatNumber-DMMbmbOw.js";import{t as Se}from"./astryxTagVariant-CHy51ES4.js";import{g as Ce,m as we,s as Te}from"./helper-CflGUxlz.js";import{n as Ee,t as De}from"./Badge-ncoLB5-N.js";import{n as Oe,t as ke}from"./BAIButton-rosPxg1S.js";import{n as Ae,t as je}from"./Token-C2_nwo4Y.js";import{n as Me,t as Ne}from"./BAIDoubleBadge-CecZAB2h.js";import{n as Pe,t as Fe}from"./BAIDoubleToken-BH32Pr5t.js";import{n as Ie,t as Le}from"./BAILink-BsFKFMyQ.js";import{n as Re,t as ze}from"./BAIIntervalView-C5KnVX0o.js";import{n as Be,t as Ve}from"./BAIProgressWithLabel-D3qdhDEw.js";import{n as He,t as Ue}from"./BAITable-BCa5F-Mu.js";import{n as We,o as Ge,r as Ke,t as qe}from"./storybook-mock-utils-BqLAdkd_.js";import{n as Je,t as w}from"./RelayResolver-BK8h-MjU.js";var T,Ye;function Xe(){return(Xe=t((()=>{se(),T={name:`circle-check`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`m16 9-5.5 5.5L8 12`,key:`xofnsj`}]],aliases:[`check-circle-2`]},T.node,Ye=ce(T)})))()}function Ze(e=[],t=[]){return e.length!==t.length||e.some((e,n)=>!Object.is(e,t[n]))}var E,Qe,D,$e;function et(){return(et=t((()=>{E=n(),Qe=(0,E.createContext)(null),D={didCatch:!1,error:null},$e=class extends E.Component{constructor(e){super(e),this.resetErrorBoundary=this.resetErrorBoundary.bind(this),this.state=D}static getDerivedStateFromError(e){return{didCatch:!0,error:e}}resetErrorBoundary(...e){let{error:t}=this.state;t!==null&&(this.props.onReset?.({args:e,reason:`imperative-api`}),this.setState(D))}componentDidCatch(e,t){this.props.onError?.(e,t)}componentDidUpdate(e,t){let{didCatch:n}=this.state,{resetKeys:r}=this.props;n&&t.error!==null&&Ze(e.resetKeys,r)&&(this.props.onReset?.({next:r,prev:e.resetKeys,reason:`keys`}),this.setState(D))}render(){let{children:e,fallbackRender:t,FallbackComponent:n,fallback:r}=this.props,{didCatch:i,error:a}=this.state,o=e;if(i){let e={error:a,resetErrorBoundary:this.resetErrorBoundary};if(typeof t==`function`)o=t(e);else if(n)o=(0,E.createElement)(n,e);else if(r!==void 0)o=r;else throw a}return(0,E.createElement)(Qe.Provider,{value:{didCatch:i,error:a,resetErrorBoundary:this.resetErrorBoundary}},o)}}})))()}var O;function k(){return(k=t((()=>{O=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIAgentTableFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},e,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[e],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null}],storageKey:null}],type:`Agent`,abstractKey:null}})(),O.hash=`4dc832f96ff5e297f42c397202784f4e`})))()}function tt(e){return e.slotName===`cuda.shares`}function nt(e,t){return(0,N.jsx)(I,{resetKeys:[t?.resources],children:(0,N.jsx)(L,{resources:t.resources})})}function rt(e,t){return(0,N.jsx)(S,{children:t?.resourceGroup?.name??t?.resourceGroupId})}function it(e,t){return(0,N.jsx)(I,{resetKeys:[e,t?.computePlugins,t?.resources],children:(0,N.jsx)(R,{value:e,record:t})})}function at(e){return e.id}var A,j,M,N,P,F,I,L,R,z;function ot(){return(ot=t((()=>{k(),A=oe(),Te(),l(),ie(),ve(),Me(),Pe(),_e(),Re(),Ie(),Be(),te(),He(),y(),s(),Ee(),pe(),Ae(),fe(),j=e(ae(),1),m(),a(),o(),p(),u(),_(),Xe(),le(),et(),M=be(),N=x(),P=[`name`,`firstContactAt`],[...P,...P.map(e=>`-${e}`)],F=e=>h(P,e),I=e=>{"use memo";let t=(0,A.c)(12),n,r;t[0]===e?(n=t[1],r=t[2]):({children:n,...r}=e,t[0]=e,t[1]=n,t[2]=r);let{t:i}=re(),{logger:a}=me(),o;t[3]===a?o=t[4]:(o=(e,t)=>a.error(`[BAIAgentTable] Cell render failed:`,e,t.componentStack),t[3]=a,t[4]=o);let s;t[5]===i?s=t[6]:(s=()=>(0,N.jsx)(ye,{type:`error`,title:i(`comp:AgentTable.FailedToLoadCellData`)}),t[5]=i,t[6]=s);let c;return t[7]!==n||t[8]!==r||t[9]!==o||t[10]!==s?(c=(0,N.jsx)($e,{onError:o,fallbackRender:s,...r,children:n}),t[7]=n,t[8]=r,t[9]=o,t[10]=s,t[11]=c):c=t[11],c},L=e=>{"use memo";let t=(0,A.c)(9),{resources:n}=e,{token:a}=de(),{mergedResourceSlots:o}=v(),s;if(t[0]!==o||t[1]!==n||t[2]!==a){let e;t[4]!==o||t[5]!==a?(e=e=>{let t=e.slotName,n=r(e.capacity),s=r(e.used);if(!n)return null;let c=i(s/n*100),l=e=>we(t,e,o),u=l(e.used),d=l(e.capacity);return(0,N.jsxs)(C,{justify:`between`,style:{width:`100%`},gap:`xs`,children:[(0,N.jsxs)(C,{gap:`xxs`,children:[(0,N.jsx)(b,{type:t}),(0,N.jsxs)(S,{children:[u,`\xA0/\xA0`,d]}),(0,N.jsx)(S,{color:`secondary`,style:{fontSize:a(`--spacing-2`)},children:Ce(t,o)})]}),(0,N.jsx)(Ve,{percent:c,strokeColor:a(c>80?`--color-error`:`--color-success`),width:120,valueLabel:xe(c)+` %`})]},t)},t[4]=o,t[5]=a,t[6]=e):e=t[6],s=f(n,e),t[0]=o,t[1]=n,t[2]=a,t[3]=s}else s=t[3];let c;return t[7]===s?c=t[8]:(c=(0,N.jsx)(C,{direction:`column`,gap:`xxs`,children:s}),t[7]=s,t[8]=c),c},R=e=>{"use memo";let t=(0,A.c)(19),{value:n,record:r}=e,i;if(t[0]!==r?.computePlugins){let e=d(r?.computePlugins,{pluginName:`cuda`});i=e?JSON.parse(e.value||`{}`):null,t[0]=r?.computePlugins,t[1]=i}else i=t[1];let a=i,o;t[2]===r?.resources?o=t[3]:(o=g(r?.resources,tt),t[2]=r?.resources,t[3]=o);let s=o,c;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(c={label:`Agent`},t[4]=c):c=t[4];let l=r?.version||``,u;t[5]===n?u=t[6]:(u=Se(`agent`,n),t[5]=n,t[6]=u);let f;t[7]!==l||t[8]!==u?(f=(0,N.jsx)(Ne,{values:[c,{label:l,variant:u}]}),t[7]=l,t[8]=u,t[9]=f):f=t[9];let p;t[10]===n?p=t[11]:(p=n&&n!==`ALIVE`?(0,N.jsx)(De,{variant:Se(`agent`,n),label:n}):null,t[10]=n,t[11]=p);let m;t[12]!==s||t[13]!==a?(m=a?(0,N.jsxs)(N.Fragment,{children:[a.cuda_version?(0,N.jsx)(Fe,{values:[{label:`CUDA`},{label:a.cuda_version,color:`green`}]}):(0,N.jsx)(je,{color:`green`,label:`CUDA Disabled`}),(0,N.jsx)(Fe,{values:[{label:`CUDA Plugin`},{label:a.version??``,color:`blue`}]}),s?(0,N.jsx)(je,{color:`blue`,label:`Fractional GPU™`}):null]}):null,t[12]=s,t[13]=a,t[14]=m):m=t[14];let h;return t[15]!==f||t[16]!==p||t[17]!==m?(h=(0,N.jsxs)(C,{direction:`column`,gap:`xxs`,align:`start`,children:[f,p,m]}),t[15]=f,t[16]=p,t[17]=m,t[18]=h):h=t[18],h},z=e=>{"use memo";let t=(0,A.c)(36),n,r,i,a,o,s;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4],o=t[5],s=t[6]):({agentsFragment:n,onClickAgentName:o,onChangeOrder:a,customizeColumns:r,lostAtByAgentId:i,...s}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a,t[5]=o,t[6]=s);let{t:l}=re(),{token:u}=de(),d=c(),f=(0,M.useFragment)(O,n),p;t[7]===l?p=t[8]:(p=l(`comp:AgentTable.Endpoint`),t[7]=l,t[8]=p);let m;t[9]===p?m=t[10]:(m=(0,N.jsxs)(N.Fragment,{children:[`ID / `,p]}),t[9]=p,t[10]=m);let h;t[11]===o?h=t[12]:(h=(e,t)=>(0,N.jsxs)(C,{direction:`column`,align:`start`,children:[o?(0,N.jsx)(Le,{type:`hover`,onClick:()=>{o(t)},children:e}):(0,N.jsx)(S,{children:e}),(0,N.jsx)(S,{color:`secondary`,children:t?.addr})]}),t[11]=o,t[12]=h);let g;if(t[13]!==d||t[14]!==r||t[15]!==i||t[16]!==l||t[17]!==m||t[18]!==h||t[19]!==u){let e;t[21]!==d||t[22]!==l?(e=(e,t)=>(0,N.jsxs)(C,{direction:`column`,align:`start`,children:[(0,N.jsx)(S,{children:e?(0,j.default)(e).format(`ll LTS`):`-`}),e&&t?.status===`ALIVE`&&(0,N.jsx)(ze,{callback:()=>d.utils.elapsedTime(e,Date.now()),delay:1e3,render:e=>(0,N.jsx)(Ne,{values:[{label:l(`comp:AgentTable.Running`)},{label:e}]})})]}),t[21]=d,t[22]=l,t[23]=e):e=t[23];let n;t[24]===i?n=t[25]:(n=(e,t)=>{let n=i?.[t.entityId];return(0,N.jsx)(S,{children:n?(0,j.default)(n).format(`ll LTS`):`-`})},t[24]=i,t[25]=n);let a;t[26]===u?a=t[27]:(a=e=>(0,N.jsx)(C,{justify:`center`,children:e===!0?(0,N.jsx)(Ye,{style:{color:u(`--color-success`),fontSize:u(`--font-size-xl`)},size:`1em`}):(0,N.jsx)(ue,{style:{color:u(`--color-text-disabled`),fontSize:u(`--font-size-xl`)},size:`1em`})}),t[26]=u,t[27]=a);let o=[{title:m,key:`name`,dataIndex:`name`,fixed:`left`,render:h,sorter:F(`name`)},{title:l(`comp:AgentTable.Region`),key:`region`,dataIndex:`region`},{title:l(`comp:AgentTable.Architecture`),key:`architecture`,dataIndex:`architecture`},{title:l(`comp:AgentTable.Version`),key:`version`,dataIndex:`version`,defaultHidden:!0},{title:l(`comp:AgentTable.Starts`),key:`firstContactAt`,dataIndex:`firstContactAt`,render:e,sorter:F(`firstContactAt`)},{title:l(`comp:AgentTable.LostAt`),key:`lostAt`,defaultHidden:!0,render:n},{title:l(`comp:AgentTable.Allocation`),key:`allocation`,render:nt},{title:l(`comp:AgentTable.ResourceGroup`),key:`resourceGroup`,render:rt},{title:l(`comp:AgentTable.Status`),key:`status`,dataIndex:`status`,render:it},{title:l(`comp:AgentTable.Schedulable`),key:`schedulable`,dataIndex:`schedulable`,render:a}];g=r?r(o):o,t[13]=d,t[14]=r,t[15]=i,t[16]=l,t[17]=m,t[18]=h,t[19]=u,t[20]=g}else g=t[20];let _=g,v;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(v={x:`max-content`},t[28]=v):v=t[28];let y;t[29]===a?y=t[30]:(y=e=>{a?.(e||null)},t[29]=a,t[30]=y);let b;return t[31]!==f||t[32]!==_||t[33]!==y||t[34]!==s?(b=(0,N.jsx)(Ue,{scroll:v,...s,rowKey:at,dataSource:f,columns:_,onChangeOrder:y}),t[31]=f,t[32]=_,t[33]=y,t[34]=s,t[35]=b):b=t[35],b}})))()}var B;function st(){return(st=t((()=>{B=(function(){var e=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{args:null,kind:`FragmentSpread`,name:`BAIAgentTableFragment`}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},r,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[r,t],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null},t],storageKey:null}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}]},params:{cacheID:`10a98973979be5500cd162937275aece`,id:null,metadata:{},name:`BAIAgentTableStoriesQuery`,operationKind:`query`,text:`query BAIAgentTableStoriesQuery {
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
`}}})(),B.hash=`58a3aa2d7de134608c6c793e14d50252`})))()}var V,H,U,ct,lt,ut,W,G,K,q,J,Y,X,Z,Q,$,dt;function ft(){return(ft=t((()=>{st(),Je(),We(),Oe(),ge(),ne(),ot(),V=n(),H=be(),U=x(),{mockClientPromise:ct,mockAnonymousClientFactory:lt}=qe(),ut={title:`Fragments/BAIAgentTable`,component:z,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIAgentTable** is a specialized table component for displaying Backend.AI agent information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `agentsFragment` | `BAIAgentTableFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickAgentName` | `(agent: AgentInList) => void` | - | Callback when agent name is clicked |\n| `onChangeOrder` | `(order: string \\| undefined) => void` | - | Callback for sorting with typed order values |\n| `lostAtByAgentId` | `Record<string, string \\| null \\| undefined>` | - | Latest lost time keyed by agent `entityId` |\n| `customizeColumns` | `(baseColumns: BAIColumnType[]) => BAIColumnType[]` | - | Function to customize table columns |\n\n## Available Sorter Keys\n- `name`\n- `firstContactAt`\n\nUse with prefix `-` for descending order (e.g., `'-firstContactAt'`).\nThe list is the key set of the v2 `AgentOrderBy` input.\n\n## Pre-configured Columns\n- **ID / Endpoint**: Agent name and address\n- **Region**: Agent region\n- **Architecture**: CPU architecture\n- **Version**: Agent version — `defaultHidden`; the status cell already prints it\n- **Starts**: First contact time and running duration\n- **Lost At**: When the agent was last observed lost — `defaultHidden`; the table reads it from the `lostAtByAgentId` prop\n- **Allocation**: Used and capacity of each resource slot with progress bars\n- **Resource Group**: Resource group name\n- **Status**: Agent status, CUDA version, plugin info\n- **Schedulable**: Whether agent can schedule new sessions\n\nHidden-by-default columns are opt-in through the table's column settings.\n\n## Customizing Columns\n`customizeColumns` receives the base array and its return value is used verbatim.\nMatch entries on `column.key`, never by index — the base list grows, and an index\nslice silently drops whichever column moved into the gap.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{agentsFragment:{control:!1,description:`GraphQL fragment reference for agent data`,table:{type:{summary:`BAIAgentTableFragment$key`}}},onClickAgentName:{action:`agent-name-clicked`,description:`Callback when agent name is clicked`,table:{type:{summary:`(agent: AgentInList) => void`}}},onChangeOrder:{action:`order-changed`,description:`Callback for sorting with typed order values`,table:{type:{summary:`(order: string | undefined) => void`}}},customizeColumns:{control:!1,description:`Function to customize table columns`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=Ke[n]||Ke.en;return(0,U.jsx)(he,{locale:r,clientPromise:ct,anonymousClientFactory:lt,children:(0,U.jsx)(ee,{deviceMetaData:Ge,children:(0,U.jsx)(e,{})})})}]},W=({onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i})=>{let{adminAgents:a}=(0,H.useLazyLoadQuery)(B,{});return(0,U.jsx)(z,{agentsFragment:a.items,onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i,pagination:{total:a.totalCount,pageSize:10}})},G=(e,t={})=>({id:btoa(`Agent:00000000-0000-0000-0000-00000000000${e}`),entityId:`00000000-0000-0000-0000-00000000000${e}`,name:`agent-00${e}`,addr:`192.168.1.${100+e}:6001`,region:e%2==0?`us-west-2`:`us-east-1`,architecture:`x86_64`,firstContactAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),resources:[{slotName:`cpu`,capacity:`16`,used:`4`},{slotName:`mem`,capacity:`34359738368`,used:`8589934592`},{slotName:`cuda.device`,capacity:`2`,used:`1`},{slotName:`cuda.shares`,capacity:`2.0`,used:`0.5`}],status:`ALIVE`,resourceGroupId:`00000000-0000-0000-0000-0000000000aa`,resourceGroup:{name:`default`},computePlugins:[{pluginName:`cuda`,value:JSON.stringify({version:`12.0.1`,cuda_version:`12.0`})}],version:`24.03.0`,schedulable:!0,...t}),K=e=>({adminAgents:{items:e,totalCount:e.length}}),q={name:`Basic`,parameters:{docs:{description:{story:`Basic agent table displaying multiple agents with their resource allocations, utilization, and status.`}}},render:e=>(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1),G(2,{status:`TERMINATED`}),G(3),G(4,{schedulable:!1}),G(5)])},children:(0,U.jsx)(W,{...e})})},J={name:`ClickableAgentNames`,parameters:{docs:{description:{story:`Demonstrates clickable agent names. Click on any agent ID to trigger the callback.`}}},render:()=>{let[e,t]=(0,V.useState)(null);return(0,U.jsxs)(`div`,{children:[(0,U.jsxs)(`div`,{style:{marginBottom:16},children:[(0,U.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1),G(2),G(3)])},children:(0,U.jsx)(W,{onClickAgentName:e=>{t(e)}})})]})}},Y={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column at the beginning of the table.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1),G(2),G(3)])},children:(0,U.jsx)(W,{customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,t)=>(0,U.jsx)(ke,{size:`small`,onClick:()=>alert(`Managing agent: ${t.name}`),children:`Manage`})},...e]})})},X={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the agent table in a loading state with reduced opacity.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1),G(2)])},children:(0,U.jsx)(W,{loading:!0})})},Z={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the agent table when no agents are available.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{Query:()=>K([])},children:(0,U.jsx)(W,{})})},Q={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays agents with different statuses to show how the table renders each state.`}}},render:()=>(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1,{status:`ALIVE`,schedulable:!0}),G(2,{status:`TERMINATED`,schedulable:!1}),G(3,{status:`ALIVE`,schedulable:!1}),G(4,{status:`LOST`,schedulable:!1})])},children:(0,U.jsx)(W,{})})},$={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.`}}},render:()=>{let[e,t]=(0,V.useState)(null),[n,r]=(0,V.useState)(`-firstContactAt`);return(0,U.jsxs)(`div`,{children:[(0,U.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,U.jsxs)(`div`,{children:[(0,U.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,U.jsxs)(`div`,{children:[(0,U.jsx)(`strong`,{children:`Sort Order:`}),` `,n||`None`]})]}),(0,U.jsx)(w,{mockResolvers:{Query:()=>K([G(1),G(2,{status:`TERMINATED`}),G(3),G(4,{schedulable:!1}),G(5),G(6)])},children:(0,U.jsx)(W,{order:n,onClickAgentName:e=>t(e),onChangeOrder:e=>r(e),customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,n)=>(0,U.jsx)(ke,{size:`small`,type:`link`,onClick:()=>t(n),children:`Select`})},...e]})})]})}},dt=[`Default`,`WithClickableAgentNames`,`WithCustomColumns`,`Loading`,`Empty`,`DifferentStatuses`,`RealWorldExample`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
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
}`,...q.parameters?.docs?.source},description:{story:`Basic agent table with mock data showing various agent states and configurations.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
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
}`,...J.parameters?.docs?.source},description:{story:`Agent table with clickable agent names. Click on any agent ID to see the callback in action.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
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
}`,...Y.parameters?.docs?.source},description:{story:"Agent table with custom column configuration using the `customizeColumns` pattern.",...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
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
}`,...X.parameters?.docs?.source},description:{story:`Agent table in loading state.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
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
}`,...Z.parameters?.docs?.source},description:{story:`Agent table with no agents (empty state).`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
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
}`,...Q.parameters?.docs?.source},description:{story:`Agent table showing different agent statuses (ALIVE, TERMINATED, etc.).`,...Q.parameters?.docs?.description}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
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
}`,...$.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...$.parameters?.docs?.description}}}})))()}ft();export{q as Default,Q as DifferentStatuses,Z as Empty,X as Loading,$ as RealWorldExample,J as WithClickableAgentNames,Y as WithCustomColumns,dt as __namedExportsOrder,ut as default};