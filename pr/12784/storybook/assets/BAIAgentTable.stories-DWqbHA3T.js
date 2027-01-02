import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{i as r,n as i,r as a,t as o}from"./toFinite-h-2-9ZQn.js";import{n as s,t as c}from"./find-BDy-bsvW.js";import{n as l,t as u}from"./map-CLZMgxwS.js";import{n as d,t as f}from"./includes-DMTgV4pD.js";import{n as p,t as m}from"./some-DkjZXzzg.js";import{a as h,i as g,n as _,o as v,r as y,s as ee}from"./BAIResourceNumberWithIcon-d4Xd6pDi.js";import{t as te}from"./jsx-runtime-MKhVqBIO.js";import{n as ne,t as re}from"./useBAIi18n-CQvU1gtM.js";import{t as ie}from"./dayjs.min-D7GtMU8l.js";import{t as ae}from"./compiler-runtime-DU4U6aph.js";import{n as oe,t as se}from"./createLucideIcon-BXqG86fR.js";import{n as ce,t as le}from"./circle-minus-CdUI-zfO.js";import{g as ue,m as de}from"./interactionModality-DfUZCg1M.js";import{n as fe,t as b}from"./Text-CNh_iJdY.js";import{t as pe,w as me}from"./hooks-BfOWnAdJ.js";import{o as he,s as ge}from"./iframe-pC1uQt2c.js";import{n as _e,t as x}from"./BAIFlex-DnaoYTJ1.js";import{n as ve,t as ye}from"./BAIAlertIconWithTooltip-brdOPPrt.js";import{t as be}from"./react-relay-CDKBZFrB.js";import{n as xe,t as Se}from"./astryxTagVariant-BBLuIuJu.js";import{a as Ce,d as we,p as Te,x as Ee,y as De}from"./helper-CqK2GEGg.js";import{n as Oe}from"./useBAILogger-C9MQc0cV.js";import{n as ke,t as Ae}from"./Badge-ncoLB5-N.js";import{n as je,t as S}from"./BAIButton-AiY9ekmE.js";import{n as Me,t as C}from"./Token-C31gjkPZ.js";import{n as Ne,t as w}from"./BAIDoubleBadge-CecZAB2h.js";import{n as Pe,t as T}from"./BAIDoubleToken-CmXV5riu.js";import{n as Fe,t as Ie}from"./BAILink-olajTRju.js";import{n as Le,t as Re}from"./BAITable-BCvUhO9c.js";import{n as ze,t as Be}from"./BAIIntervalView-BV-tpiZM.js";import{n as Ve,t as He}from"./BAIProgressWithLabel-WinuDw8P.js";import{n as Ue,o as We,r as E,t as Ge}from"./storybook-mock-utils-BqLAdkd_.js";import{n as Ke,t as D}from"./RelayResolver-BK8h-MjU.js";var O,qe;function Je(){return(Je=t((()=>{oe(),O={name:`circle-check`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`m16 9-5.5 5.5L8 12`,key:`xofnsj`}]],aliases:[`check-circle-2`]},O.node,qe=se(O)})))()}function Ye(e=[],t=[]){return e.length!==t.length||e.some((e,n)=>!Object.is(e,t[n]))}var k,Xe,A,Ze;function Qe(){return(Qe=t((()=>{k=n(),Xe=(0,k.createContext)(null),A={didCatch:!1,error:null},Ze=class extends k.Component{constructor(e){super(e),this.resetErrorBoundary=this.resetErrorBoundary.bind(this),this.state=A}static getDerivedStateFromError(e){return{didCatch:!0,error:e}}resetErrorBoundary(...e){let{error:t}=this.state;t!==null&&(this.props.onReset?.({args:e,reason:`imperative-api`}),this.setState(A))}componentDidCatch(e,t){this.props.onError?.(e,t)}componentDidUpdate(e,t){let{didCatch:n}=this.state,{resetKeys:r}=this.props;n&&t.error!==null&&Ye(e.resetKeys,r)&&(this.props.onReset?.({next:r,prev:e.resetKeys,reason:`keys`}),this.setState(A))}render(){let{children:e,fallbackRender:t,FallbackComponent:n,fallback:r}=this.props,{didCatch:i,error:a}=this.state,o=e;if(i){let e={error:a,resetErrorBoundary:this.resetErrorBoundary};if(typeof t==`function`)o=t(e);else if(n)o=(0,k.createElement)(n,e);else if(r!==void 0)o=r;else throw a}return(0,k.createElement)(Xe.Provider,{value:{didCatch:i,error:a,resetErrorBoundary:this.resetErrorBoundary}},o)}}})))()}var j;function $e(){return($e=t((()=>{j=(function(){var e={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIAgentTableFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},e,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[e],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null}],storageKey:null}],type:`Agent`,abstractKey:null}})(),j.hash=`4dc832f96ff5e297f42c397202784f4e`})))()}function et(e){return e.slotName===`cuda.shares`}function tt(e,t){return(0,P.jsx)(L,{resetKeys:[t?.resources],children:(0,P.jsx)(ot,{resources:t.resources})})}function nt(e,t){return(0,P.jsx)(b,{children:t?.resourceGroup?.name??t?.resourceGroupId})}function rt(e,t){return(0,P.jsx)(L,{resetKeys:[e,t?.computePlugins,t?.resources],children:(0,P.jsx)(st,{value:e,record:t})})}function it(e){return e.id}var M,N,at,P,F,I,L,ot,st,R;function ct(){return(ct=t((()=>{$e(),M=ae(),xe(),Ee(),Ce(),pe(),re(),ve(),Ne(),Pe(),_e(),ze(),Fe(),Ve(),y(),Le(),g(),ke(),fe(),Me(),de(),N=e(ie(),1),d(),a(),o(),u(),s(),m(),Je(),ce(),Qe(),at=be(),P=te(),F=[`name`,`firstContactAt`],[...F,...F.map(e=>`-${e}`)],I=e=>f(F,e),L=e=>{"use memo";let t=(0,M.c)(12),n,r;t[0]===e?(n=t[1],r=t[2]):({children:n,...r}=e,t[0]=e,t[1]=n,t[2]=r);let{t:i}=ne(),{logger:a}=Oe(),o;t[3]===a?o=t[4]:(o=(e,t)=>a.error(`[BAIAgentTable] Cell render failed:`,e,t.componentStack),t[3]=a,t[4]=o);let s;t[5]===i?s=t[6]:(s=()=>(0,P.jsx)(ye,{type:`error`,title:i(`comp:AgentTable.FailedToLoadCellData`)}),t[5]=i,t[6]=s);let c;return t[7]!==n||t[8]!==r||t[9]!==o||t[10]!==s?(c=(0,P.jsx)(Ze,{onError:o,fallbackRender:s,...r,children:n}),t[7]=n,t[8]=r,t[9]=o,t[10]=s,t[11]=c):c=t[11],c},ot=e=>{"use memo";let t=(0,M.c)(9),{resources:n}=e,{token:a}=ue(),{mergedResourceSlots:o}=h(),s;if(t[0]!==o||t[1]!==n||t[2]!==a){let e;t[4]!==o||t[5]!==a?(e=e=>{let t=e.slotName,n=r(e.capacity),s=r(e.used);if(!n)return null;let c=i(s/n*100),l=e=>we(t,e,o),u=l(e.used),d=l(e.capacity);return(0,P.jsxs)(x,{justify:`between`,style:{width:`100%`},gap:`xs`,children:[(0,P.jsxs)(x,{gap:`xxs`,children:[(0,P.jsx)(_,{type:t}),(0,P.jsxs)(b,{children:[u,`\xA0/\xA0`,d]}),(0,P.jsx)(b,{color:`secondary`,style:{fontSize:a(`--spacing-2`)},children:Te(t,o)})]}),(0,P.jsx)(He,{percent:c,strokeColor:a(c>80?`--color-error`:`--color-success`),width:120,valueLabel:De(c)+` %`})]},t)},t[4]=o,t[5]=a,t[6]=e):e=t[6],s=l(n,e),t[0]=o,t[1]=n,t[2]=a,t[3]=s}else s=t[3];let c;return t[7]===s?c=t[8]:(c=(0,P.jsx)(x,{direction:`column`,gap:`xxs`,children:s}),t[7]=s,t[8]=c),c},st=e=>{"use memo";let t=(0,M.c)(19),{value:n,record:r}=e,i;if(t[0]!==r?.computePlugins){let e=c(r?.computePlugins,{pluginName:`cuda`});i=e?JSON.parse(e.value||`{}`):null,t[0]=r?.computePlugins,t[1]=i}else i=t[1];let a=i,o;t[2]===r?.resources?o=t[3]:(o=p(r?.resources,et),t[2]=r?.resources,t[3]=o);let s=o,l;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(l={label:`Agent`},t[4]=l):l=t[4];let u=r?.version||``,d;t[5]===n?d=t[6]:(d=Se(`agent`,n),t[5]=n,t[6]=d);let f;t[7]!==u||t[8]!==d?(f=(0,P.jsx)(w,{values:[l,{label:u,variant:d}]}),t[7]=u,t[8]=d,t[9]=f):f=t[9];let m;t[10]===n?m=t[11]:(m=n&&n!==`ALIVE`?(0,P.jsx)(Ae,{variant:Se(`agent`,n),label:n}):null,t[10]=n,t[11]=m);let h;t[12]!==s||t[13]!==a?(h=a?(0,P.jsxs)(P.Fragment,{children:[a.cuda_version?(0,P.jsx)(T,{values:[{label:`CUDA`},{label:a.cuda_version,color:`green`}]}):(0,P.jsx)(C,{color:`green`,label:`CUDA Disabled`}),(0,P.jsx)(T,{values:[{label:`CUDA Plugin`},{label:a.version??``,color:`blue`}]}),s?(0,P.jsx)(C,{color:`blue`,label:`Fractional GPU™`}):null]}):null,t[12]=s,t[13]=a,t[14]=h):h=t[14];let g;return t[15]!==f||t[16]!==m||t[17]!==h?(g=(0,P.jsxs)(x,{direction:`column`,gap:`xxs`,align:`start`,children:[f,m,h]}),t[15]=f,t[16]=m,t[17]=h,t[18]=g):g=t[18],g},R=e=>{"use memo";let t=(0,M.c)(36),n,r,i,a,o,s;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4],o=t[5],s=t[6]):({agentsFragment:n,onClickAgentName:o,onChangeOrder:a,customizeColumns:r,lostAtByAgentId:i,...s}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a,t[5]=o,t[6]=s);let{t:c}=ne(),{token:l}=ue(),u=me(),d=(0,at.useFragment)(j,n),f;t[7]===c?f=t[8]:(f=c(`comp:AgentTable.Endpoint`),t[7]=c,t[8]=f);let p;t[9]===f?p=t[10]:(p=(0,P.jsxs)(P.Fragment,{children:[`ID / `,f]}),t[9]=f,t[10]=p);let m;t[11]===o?m=t[12]:(m=(e,t)=>(0,P.jsxs)(x,{direction:`column`,align:`start`,children:[o?(0,P.jsx)(Ie,{type:`hover`,onClick:()=>{o(t)},children:e}):(0,P.jsx)(b,{children:e}),(0,P.jsx)(b,{color:`secondary`,children:t?.addr})]}),t[11]=o,t[12]=m);let h;if(t[13]!==u||t[14]!==r||t[15]!==i||t[16]!==c||t[17]!==p||t[18]!==m||t[19]!==l){let e;t[21]!==u||t[22]!==c?(e=(e,t)=>(0,P.jsxs)(x,{direction:`column`,align:`start`,children:[(0,P.jsx)(b,{children:e?(0,N.default)(e).format(`ll LTS`):`-`}),e&&t?.status===`ALIVE`&&(0,P.jsx)(Be,{callback:()=>u.utils.elapsedTime(e,Date.now()),delay:1e3,render:e=>(0,P.jsx)(w,{values:[{label:c(`comp:AgentTable.Running`)},{label:e}]})})]}),t[21]=u,t[22]=c,t[23]=e):e=t[23];let n;t[24]===i?n=t[25]:(n=(e,t)=>{let n=i?.[t.entityId];return(0,P.jsx)(b,{children:n?(0,N.default)(n).format(`ll LTS`):`-`})},t[24]=i,t[25]=n);let a;t[26]===l?a=t[27]:(a=e=>(0,P.jsx)(x,{justify:`center`,children:e===!0?(0,P.jsx)(qe,{style:{color:l(`--color-success`),fontSize:l(`--font-size-xl`)},size:`1em`}):(0,P.jsx)(le,{style:{color:l(`--color-text-disabled`),fontSize:l(`--font-size-xl`)},size:`1em`})}),t[26]=l,t[27]=a);let o=[{title:p,key:`name`,dataIndex:`name`,fixed:`left`,render:m,sorter:I(`name`)},{title:c(`comp:AgentTable.Region`),key:`region`,dataIndex:`region`},{title:c(`comp:AgentTable.Architecture`),key:`architecture`,dataIndex:`architecture`},{title:c(`comp:AgentTable.Version`),key:`version`,dataIndex:`version`,defaultHidden:!0},{title:c(`comp:AgentTable.Starts`),key:`firstContactAt`,dataIndex:`firstContactAt`,render:e,sorter:I(`firstContactAt`)},{title:c(`comp:AgentTable.LostAt`),key:`lostAt`,defaultHidden:!0,render:n},{title:c(`comp:AgentTable.Allocation`),key:`allocation`,render:tt},{title:c(`comp:AgentTable.ResourceGroup`),key:`resourceGroup`,render:nt},{title:c(`comp:AgentTable.Status`),key:`status`,dataIndex:`status`,render:rt},{title:c(`comp:AgentTable.Schedulable`),key:`schedulable`,dataIndex:`schedulable`,render:a}];h=r?r(o):o,t[13]=u,t[14]=r,t[15]=i,t[16]=c,t[17]=p,t[18]=m,t[19]=l,t[20]=h}else h=t[20];let g=h,_;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(_={x:`max-content`},t[28]=_):_=t[28];let v;t[29]===a?v=t[30]:(v=e=>{a?.(e||null)},t[29]=a,t[30]=v);let y;return t[31]!==d||t[32]!==g||t[33]!==v||t[34]!==s?(y=(0,P.jsx)(Re,{scroll:_,...s,rowKey:it,dataSource:d,columns:g,onChangeOrder:v}),t[31]=d,t[32]=g,t[33]=v,t[34]=s,t[35]=y):y=t[35],y}})))()}var z;function lt(){return(lt=t((()=>{z=(function(){var e=[{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},n={alias:null,args:null,kind:`ScalarField`,name:`totalCount`,storageKey:null},r={alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{args:null,kind:`FragmentSpread`,name:`BAIAgentTableFragment`}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentPage`,kind:`LinkedField`,name:`adminAgents`,plural:!1,selections:[{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`items`,plural:!0,selections:[t,{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},r,{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`firstContactAt`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`resourceGroupId`,storageKey:null},{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`resourceGroup`,plural:!1,selections:[r,t],storageKey:null},{alias:null,args:null,concreteType:`AgentComputePlugin`,kind:`LinkedField`,name:`computePlugins`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`pluginName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`value`,storageKey:null}],storageKey:null},{alias:null,args:null,concreteType:`AgentResource`,kind:`LinkedField`,name:`resources`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`slotName`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`capacity`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`used`,storageKey:null},t],storageKey:null}],storageKey:null},n],storageKey:`adminAgents(limit:100,offset:0)`}]},params:{cacheID:`10a98973979be5500cd162937275aece`,id:null,metadata:{},name:`BAIAgentTableStoriesQuery`,operationKind:`query`,text:`query BAIAgentTableStoriesQuery {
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
`}}})(),z.hash=`58a3aa2d7de134608c6c793e14d50252`})))()}var B,ut,V,dt,ft,H,U,W,G,K,q,J,Y,X,Z,Q,pt;function $(){return($=t((()=>{lt(),Ke(),Ue(),je(),ge(),ee(),ct(),B=n(),ut=be(),V=te(),{mockClientPromise:dt,mockAnonymousClientFactory:ft}=Ge(),H={title:`Fragments/BAIAgentTable`,component:R,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIAgentTable** is a specialized table component for displaying Backend.AI agent information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `agentsFragment` | `BAIAgentTableFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickAgentName` | `(agent: AgentInList) => void` | - | Callback when agent name is clicked |\n| `onChangeOrder` | `(order: string \\| undefined) => void` | - | Callback for sorting with typed order values |\n| `lostAtByAgentId` | `Record<string, string \\| null \\| undefined>` | - | Latest lost time keyed by agent `entityId` |\n| `customizeColumns` | `(baseColumns: BAIColumnType[]) => BAIColumnType[]` | - | Function to customize table columns |\n\n## Available Sorter Keys\n- `name`\n- `firstContactAt`\n\nUse with prefix `-` for descending order (e.g., `'-firstContactAt'`).\nThe list is the key set of the v2 `AgentOrderBy` input.\n\n## Pre-configured Columns\n- **ID / Endpoint**: Agent name and address\n- **Region**: Agent region\n- **Architecture**: CPU architecture\n- **Version**: Agent version — `defaultHidden`; the status cell already prints it\n- **Starts**: First contact time and running duration\n- **Lost At**: When the agent was last observed lost — `defaultHidden`; the table reads it from the `lostAtByAgentId` prop\n- **Allocation**: Used and capacity of each resource slot with progress bars\n- **Resource Group**: Resource group name\n- **Status**: Agent status, CUDA version, plugin info\n- **Schedulable**: Whether agent can schedule new sessions\n\nHidden-by-default columns are opt-in through the table's column settings.\n\n## Customizing Columns\n`customizeColumns` receives the base array and its return value is used verbatim.\nMatch entries on `column.key`, never by index — the base list grows, and an index\nslice silently drops whichever column moved into the gap.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{agentsFragment:{control:!1,description:`GraphQL fragment reference for agent data`,table:{type:{summary:`BAIAgentTableFragment$key`}}},onClickAgentName:{action:`agent-name-clicked`,description:`Callback when agent name is clicked`,table:{type:{summary:`(agent: AgentInList) => void`}}},onChangeOrder:{action:`order-changed`,description:`Callback for sorting with typed order values`,table:{type:{summary:`(order: string | undefined) => void`}}},customizeColumns:{control:!1,description:`Function to customize table columns`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=E[n]||E.en;return(0,V.jsx)(he,{locale:r,clientPromise:dt,anonymousClientFactory:ft,children:(0,V.jsx)(v,{deviceMetaData:We,children:(0,V.jsx)(e,{})})})}]},U=({onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i})=>{let{adminAgents:a}=(0,ut.useLazyLoadQuery)(z,{});return(0,V.jsx)(R,{agentsFragment:a.items,onClickAgentName:e,onChangeOrder:t,customizeColumns:n,loading:r,order:i,pagination:{total:a.totalCount,pageSize:10}})},W=(e,t={})=>({id:btoa(`Agent:00000000-0000-0000-0000-00000000000${e}`),entityId:`00000000-0000-0000-0000-00000000000${e}`,name:`agent-00${e}`,addr:`192.168.1.${100+e}:6001`,region:e%2==0?`us-west-2`:`us-east-1`,architecture:`x86_64`,firstContactAt:new Date(Date.now()-e*24*60*60*1e3).toISOString(),resources:[{slotName:`cpu`,capacity:`16`,used:`4`},{slotName:`mem`,capacity:`34359738368`,used:`8589934592`},{slotName:`cuda.device`,capacity:`2`,used:`1`},{slotName:`cuda.shares`,capacity:`2.0`,used:`0.5`}],status:`ALIVE`,resourceGroupId:`00000000-0000-0000-0000-0000000000aa`,resourceGroup:{name:`default`},computePlugins:[{pluginName:`cuda`,value:JSON.stringify({version:`12.0.1`,cuda_version:`12.0`})}],version:`24.03.0`,schedulable:!0,...t}),G=e=>({adminAgents:{items:e,totalCount:e.length}}),K={name:`Basic`,parameters:{docs:{description:{story:`Basic agent table displaying multiple agents with their resource allocations, utilization, and status.`}}},render:e=>(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1),W(2,{status:`TERMINATED`}),W(3),W(4,{schedulable:!1}),W(5)])},children:(0,V.jsx)(U,{...e})})},q={name:`ClickableAgentNames`,parameters:{docs:{description:{story:`Demonstrates clickable agent names. Click on any agent ID to trigger the callback.`}}},render:()=>{let[e,t]=(0,B.useState)(null);return(0,V.jsxs)(`div`,{children:[(0,V.jsxs)(`div`,{style:{marginBottom:16},children:[(0,V.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1),W(2),W(3)])},children:(0,V.jsx)(U,{onClickAgentName:e=>{t(e)}})})]})}},J={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column at the beginning of the table.`}}},render:()=>(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1),W(2),W(3)])},children:(0,V.jsx)(U,{customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,t)=>(0,V.jsx)(S,{size:`small`,onClick:()=>alert(`Managing agent: ${t.name}`),children:`Manage`})},...e]})})},Y={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the agent table in a loading state with reduced opacity.`}}},render:()=>(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1),W(2)])},children:(0,V.jsx)(U,{loading:!0})})},X={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the agent table when no agents are available.`}}},render:()=>(0,V.jsx)(D,{mockResolvers:{Query:()=>G([])},children:(0,V.jsx)(U,{})})},Z={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays agents with different statuses to show how the table renders each state.`}}},render:()=>(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1,{status:`ALIVE`,schedulable:!0}),W(2,{status:`TERMINATED`,schedulable:!1}),W(3,{status:`ALIVE`,schedulable:!1}),W(4,{status:`LOST`,schedulable:!1})])},children:(0,V.jsx)(U,{})})},Q={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.`}}},render:()=>{let[e,t]=(0,B.useState)(null),[n,r]=(0,B.useState)(`-firstContactAt`);return(0,V.jsxs)(`div`,{children:[(0,V.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,V.jsxs)(`div`,{children:[(0,V.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.name:`None`]}),(0,V.jsxs)(`div`,{children:[(0,V.jsx)(`strong`,{children:`Sort Order:`}),` `,n||`None`]})]}),(0,V.jsx)(D,{mockResolvers:{Query:()=>G([W(1),W(2,{status:`TERMINATED`}),W(3),W(4,{schedulable:!1}),W(5),W(6)])},children:(0,V.jsx)(U,{order:n,onClickAgentName:e=>t(e),onChangeOrder:e=>r(e),customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,n)=>(0,V.jsx)(S,{size:`small`,type:`link`,onClick:()=>t(n),children:`Select`})},...e]})})]})}},pt=[`Default`,`WithClickableAgentNames`,`WithCustomColumns`,`Loading`,`Empty`,`DifferentStatuses`,`RealWorldExample`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
}`,...Q.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...Q.parameters?.docs?.description}}}})))()}$();export{K as Default,Z as DifferentStatuses,X as Empty,Y as Loading,Q as RealWorldExample,q as WithClickableAgentNames,J as WithCustomColumns,pt as __namedExportsOrder,H as default};