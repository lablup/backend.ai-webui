import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./toString-DisgP18h.js";import{i as a,n as o,r as s,t as c}from"./toFinite-h-2-9ZQn.js";import{n as l,t as u}from"./toInteger-CZy_sk2Z.js";import{_ as d,v as f}from"./_Uint8Array-Cb-jzVD9.js";import{A as p,j as m,t as h}from"./hooks-BVY2z4U5.js";import{n as g,t as _}from"./forEach-D-EZKVpC.js";import{n as v,t as y}from"./map-BiKmjJiP.js";import{n as b,t as x}from"./includes-DMTgV4pD.js";import{n as S,t as C}from"./isEmpty-SRC6Jtfi.js";import{n as w,t as T}from"./split-BSW2HsXS.js";import{a as E,i as D,n as O,o as k,r as ee,s as te}from"./BAIResourceNumberWithIcon-BDrwHCF5.js";import{t as ne}from"./compiler-runtime-DU4U6aph.js";import{t as re}from"./jsx-runtime-MKhVqBIO.js";import{n as ie,t as ae}from"./useBAIi18n-C0CS344O.js";import{t as oe}from"./dayjs.min-D7GtMU8l.js";import{n as se,t as ce}from"./circle-check-Tv3pY3fd.js";import{n as le,t as ue}from"./circle-minus-CdUI-zfO.js";import{d as de,l as fe}from"./touchPresentation-D4qcB20E.js";import{n as pe,t as A}from"./Text-BYGohqEv.js";import{n as me}from"./useBAILogger-C9MQc0cV.js";import{h as he,m as j,o as ge,s as _e}from"./iframe-2okXnd5-.js";import{n as ve,t as M}from"./BAIFlex-Bj0wA43N.js";import{n as ye,t as be}from"./BAIAlertIconWithTooltip-Di8vLNpp.js";import{t as xe}from"./react-relay-BQkexfz5.js";import{t as Se}from"./astryxTagVariant-G-qTOScM.js";import{c as Ce,i as we,n as N,p as P,r as Te}from"./helper-DcyETjpz.js";import{n as Ee,t as De}from"./Badge-DFpx1nie.js";import{n as Oe,t as ke}from"./BAIButton-BmQn4Q4-.js";import{n as Ae,t as je}from"./Token-DgXKKuKE.js";import{n as Me,t as Ne}from"./BAIDoubleBadge-DrhhYK0y.js";import{n as Pe,t as Fe}from"./BAIDoubleToken-D7qxV0Nl.js";import{n as Ie,t as Le}from"./BAILink-DeF8LHXX.js";import{n as Re,t as ze}from"./BAIIntervalView-Hi4QjfLk.js";import{n as Be,t as F}from"./BAIProgressWithLabel-CLCvKKdw.js";import{n as Ve,t as He}from"./BAITable-NhFXFGrz.js";import{n as Ue,o as We,r as Ge,t as Ke}from"./storybook-mock-utils-BqLAdkd_.js";import{n as qe,t as I}from"./RelayResolver-BB7zflQJ.js";function Je(e=[],t=[]){return e.length!==t.length||e.some((e,n)=>!Object.is(e,t[n]))}var L,Ye,Xe,Ze;function Qe(){return(Qe=t((()=>{L=n(),Ye=(0,L.createContext)(null),Xe={didCatch:!1,error:null},Ze=class extends L.Component{constructor(e){super(e),this.resetErrorBoundary=this.resetErrorBoundary.bind(this),this.state=Xe}static getDerivedStateFromError(e){return{didCatch:!0,error:e}}resetErrorBoundary(...e){let{error:t}=this.state;t!==null&&(this.props.onReset?.({args:e,reason:`imperative-api`}),this.setState(Xe))}componentDidCatch(e,t){this.props.onError?.(e,t)}componentDidUpdate(e,t){let{didCatch:n}=this.state,{resetKeys:r}=this.props;n&&t.error!==null&&Je(e.resetKeys,r)&&(this.props.onReset?.({next:r,prev:e.resetKeys,reason:`keys`}),this.setState(Xe))}render(){let{children:e,fallbackRender:t,FallbackComponent:n,fallback:r}=this.props,{didCatch:i,error:a}=this.state,o=e;if(i){let e={error:a,resetErrorBoundary:this.resetErrorBoundary};if(typeof t==`function`)o=t(e);else if(n)o=(0,L.createElement)(n,e);else if(r!==void 0)o=r;else throw a}return(0,L.createElement)(Ye.Provider,{value:{didCatch:i,error:a,resetErrorBoundary:this.resetErrorBoundary}},o)}}})))()}var $e;function et(){return(et=t((()=>{$e={argumentDefinitions:[],kind:`Fragment`,metadata:{plural:!0},name:`BAIAgentTableFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`first_contact`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`occupied_slots`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`available_slots`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`live_stat`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scaling_group`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`compute_plugins`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`lost_at`,storageKey:null}],type:`AgentNode`,abstractKey:null},$e.hash=`73cb32c95a2360f7165430aa991c1b7d`})))()}function tt(e){return(0,z.jsx)(A,{children:e?(0,ot.default)(e).format(`ll LTS`):`-`})}function nt(e,t){return(0,z.jsx)(H,{resetKeys:[t?.occupied_slots,t?.available_slots],children:(0,z.jsx)(ct,{record:t})})}function rt(e,t){return(0,z.jsx)(H,{resetKeys:[t?.live_stat],children:(0,z.jsx)(ut,{record:t})})}function it(e,t){return(0,z.jsx)(H,{resetKeys:[e,t?.compute_plugins,t?.available_slots],children:(0,z.jsx)(dt,{value:e,record:t})})}function at(e){return e.id}var R,ot,st,z,B,V,H,ct,lt,ut,dt,ft;function pt(){return(pt=t((()=>{et(),R=ne(),Ce(),h(),ae(),ye(),Me(),Pe(),ve(),Re(),Ie(),Be(),ee(),he(),Ve(),D(),p(),Ee(),pe(),Ae(),fe(),ot=e(oe(),1),b(),y(),c(),s(),d(),u(),g(),i(),T(),C(),se(),le(),Qe(),st=xe(),z=re(),B=[`id`,`first_contact`,`scaling_group`,`status`,`schedulable`,`region`,`version`,`lost_at`],[...B,...B.map(e=>`-${e}`)],V=e=>x(B,e),H=e=>{let t=(0,R.c)(12),n,r;t[0]===e?(n=t[1],r=t[2]):({children:n,...r}=e,t[0]=e,t[1]=n,t[2]=r);let{t:i}=ie(),{logger:a}=me(),o;t[3]===a?o=t[4]:(o=(e,t)=>a.error(`[BAIAgentTable] Cell render failed:`,e,t.componentStack),t[3]=a,t[4]=o);let s;t[5]===i?s=t[6]:(s=()=>(0,z.jsx)(be,{type:`error`,title:i(`comp:AgentTable.FailedToLoadCellData`)}),t[5]=i,t[6]=s);let c;return t[7]!==n||t[8]!==r||t[9]!==o||t[10]!==s?(c=(0,z.jsx)(Ze,{onError:o,fallbackRender:s,...r,children:n}),t[7]=n,t[8]=r,t[9]=o,t[10]=s,t[11]=c):c=t[11],c},ct=e=>{let t=(0,R.c)(13),{record:n}=e,{token:r}=de(),{mergedResourceSlots:i}=E(),s,c,l,u;if(t[0]!==i||t[1]!==n?.available_slots||t[2]!==n?.occupied_slots||t[3]!==r){let e=JSON.parse(n?.occupied_slots||`{}`),d=JSON.parse(n?.available_slots||`{}`);s=M,c=`column`,l=`xxs`,u=v(d,(t,n)=>{if(n===`cpu`){let t=o(a(e.cpu)/a(d.cpu)*100);return(0,z.jsxs)(M,{justify:`between`,style:{width:`100%`},gap:`xs`,children:[(0,z.jsxs)(M,{gap:`xxs`,children:[(0,z.jsx)(O,{type:n},n),(0,z.jsxs)(A,{children:[P(e.cpu||0,0),`\xA0/\xA0`,P(d.cpu||0,0)]}),(0,z.jsx)(A,{color:`secondary`,style:{fontSize:r(`--spacing-2`)},children:i.cpu?.display_unit})]}),(0,z.jsx)(F,{percent:t,strokeColor:r(t>80?`--color-error`:`--color-success`),width:120,valueLabel:P(t,1)+` %`})]},n)}if(n===`mem`){let t=o(a(e.mem)/a(d.mem)*100);return(0,z.jsxs)(M,{justify:`between`,style:{width:`100%`},gap:`xs`,children:[(0,z.jsxs)(M,{gap:`xxs`,children:[(0,z.jsx)(O,{type:`mem`}),(0,z.jsxs)(A,{children:[N(e.mem,`g`,0)?.numberFixed??0,`\xA0/\xA0`,N(d.mem,`g`,0)?.numberFixed??0]}),(0,z.jsx)(A,{color:`secondary`,style:{fontSize:r(`--spacing-2`)},children:`GiB`})]}),(0,z.jsx)(F,{percent:t,strokeColor:r(t>80?`--color-error`:`--color-success`),width:120,valueLabel:P(t,1)+` %`})]},`mem`)}if(d[n]){let t=o(a(e[n])/a(d[n])*100);return(0,z.jsxs)(M,{justify:`between`,gap:`xs`,style:{width:`100%`},children:[(0,z.jsxs)(M,{gap:`xxs`,children:[(0,z.jsx)(O,{type:n},n),(0,z.jsxs)(A,{children:[P(e[n]||0,2),`\xA0/\xA0`,P(d[n],2)]}),(0,z.jsx)(A,{color:`secondary`,style:{fontSize:r(`--spacing-2`)},children:i[n]?.display_unit})]}),(0,z.jsx)(F,{percent:t,strokeColor:r(t>80?`--color-error`:`--color-success`),width:120,valueLabel:P(t,1)+` %`})]},n)}}),t[0]=i,t[1]=n?.available_slots,t[2]=n?.occupied_slots,t[3]=r,t[4]=s,t[5]=c,t[6]=l,t[7]=u}else s=t[4],c=t[5],l=t[6],u=t[7];let d;return t[8]!==s||t[9]!==c||t[10]!==l||t[11]!==u?(d=(0,z.jsx)(s,{direction:c,gap:l,children:u}),t[8]=s,t[9]=c,t[10]=l,t[11]=u,t[12]=d):d=t[12],d},lt=e=>{let t=(0,R.c)(29),{value:n,record:i,hiddenLiveStatKeys:a}=e,{t:s}=ie(),{mergedResourceSlots:c}=E(),u;if(t[0]!==a||t[1]!==c||t[2]!==i?.available_slots||t[3]!==i?.status||t[4]!==s||t[5]!==n){u=Symbol.for(`react.early_return_sentinel`);bb0:{let e=JSON.parse(n||`{}`),d=JSON.parse(i?.available_slots||`{}`);if(i?.status===`ALIVE`){let n={cpu_util:{capacity:0,current:0,ratio:0},mem_util:{capacity:0,current:0,ratio:0}};if(e&&e.node&&e.devices){let t=f(e.devices.cpu_util).length;n.cpu_util.capacity=o(e.node.cpu_util.capacity),n.cpu_util.current=o(e.node.cpu_util.current),n.cpu_util.ratio=Math.min(o(e.node.cpu_util.pct)/100/(t||1),1),n.mem_util.capacity=l(d.mem||e.node.mem.capacity),n.mem_util.current=l(e.node.mem.current),n.mem_util.ratio=n.mem_util.current/n.mem_util.capacity||0}_(f(e?.node),t=>{[`cpu_util`,`mem`,`disk`,`net_rx`,`net_tx`].includes(t)||(x(t,`_util`)?n[t]={capacity:o(e.node[t].capacity)||100,current:o(e.node[t].current),ratio:o(e.node[t].current)/100||0}:t.includes(`_mem`)&&(n[t]={capacity:o(e.node[t].capacity),current:o(e.node[t].current),ratio:o(e.node[t].pct)/100||0}))});let i=we(r(n.mem_util.capacity),`auto`)?.unit||`g`,s;t[7]===Symbol.for(`react.memo_cache_sentinel`)?(s={minWidth:200,width:`100%`},t[7]=s):s=t[7];let p=c.cpu?.human_readable_name,m;t[8]===p?m=t[9]:(m=(0,z.jsx)(A,{children:p}),t[8]=p,t[9]=m);let h=n.cpu_util.ratio*100,g=P(o(n.cpu_util.ratio*100),1)+` %`,y;t[10]!==h||t[11]!==g?(y=(0,z.jsx)(F,{percent:h,width:120,valueLabel:g}),t[10]=h,t[11]=g,t[12]=y):y=t[12];let b;t[13]!==m||t[14]!==y?(b=(0,z.jsxs)(M,{justify:`between`,style:s,"data-testid":`live-stat-cpu`,children:[m,y]}),t[13]=m,t[14]=y,t[15]=b):b=t[15];let S;t[16]===Symbol.for(`react.memo_cache_sentinel`)?(S={minWidth:200,width:`100%`},t[16]=S):S=t[16];let C=c.mem?.human_readable_name,T;t[17]===C?T=t[18]:(T=(0,z.jsx)(A,{children:C}),t[17]=C,t[18]=T);let E=n.mem_util.ratio*100,D=N(r(n.mem_util.current),i)?.numberFixed+` / `+N(r(n.mem_util.capacity),i)?.displayValue,O;t[19]!==E||t[20]!==D?(O=(0,z.jsx)(F,{percent:E,width:120,valueLabel:D}),t[19]=E,t[20]=D,t[21]=O):O=t[21];let k;t[22]!==T||t[23]!==O?(k=(0,z.jsxs)(M,{justify:`between`,style:S,"data-testid":`live-stat-mem`,children:[T,O]}),t[22]=T,t[23]=O,t[24]=k):k=t[24],u=(0,z.jsxs)(M,{direction:`column`,gap:`xxs`,children:[b,k,v(f(e?.node),t=>{if(!([`cpu_util`,`mem`,`disk`].includes(t)||x(a,t))){if(x(t,`_util`)){let e=w(t,`_`)[0]+`.device`;return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsxs)(A,{children:[c[e]?.human_readable_name,`(util)`]}),(0,z.jsx)(F,{width:120,percent:n[t].current/n[t].capacity*100||0,valueLabel:o(P(n[t].ratio*100,1))+` %`})]},t)}if(x(t,`_mem`)){let e=w(t,`_`)[0]+`.device`,i=we(r(n[t].capacity),`auto`)?.unit||`g`;return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsxs)(A,{children:[c[e]?.human_readable_name,`(mem)`]}),(0,z.jsx)(F,{width:120,percent:n[t].current/n[t].capacity*100||0,valueLabel:N(r(n[t].current),i)?.numberFixed+` / `+N(r(n[t].capacity),i)?.displayValue})]},t)}if(x(t,`_power`)){let n=w(t,`_`).slice(0,-1).join(`-`)+`.device`,r=c[n]?.human_readable_name;return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsx)(j,{children:`${r}(power)`}),(0,z.jsx)(j,{children:`${P(e.node[t]?.current,2)} ${e.node[t].unit_hint}`})]},t)}if(x(t,`_temperature`)){let n=w(t,`_`).slice(0,-1).join(`_`)+`.device`,r=c[n]?.human_readable_name;return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsx)(j,{children:`${r}(temp)`}),(0,z.jsx)(j,{children:`${P(e.node[t]?.current,2)} °C`})]},t)}if(x([`net_rx`,`net_tx`],t)){let n=Te(e.node[t]?.current,`auto`);return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsx)(j,{children:t===`net_rx`?`Net Rx`:`Net Tx`}),(0,z.jsx)(j,{children:`${n?.numberFixed??0} ${n?.unit.toUpperCase()??``}bps`})]},t)}return(0,z.jsxs)(M,{justify:`between`,style:{minWidth:200,width:`100%`},gap:`xxs`,"data-testid":`live-stat-${t}`,children:[(0,z.jsx)(j,{children:t}),(0,z.jsx)(j,{children:`${P(e.node[t]?.current??0,2)}${e.node[t]?.unit_hint?` ${e.node[t].unit_hint}`:``}`})]},t)}})]});break bb0}{let e;t[25]===s?e=t[26]:(e=s(`comp:AgentTable.NoAvailableLiveStat`),t[25]=s,t[26]=e);let n;t[27]===e?n=t[28]:(n=(0,z.jsx)(z.Fragment,{children:e}),t[27]=e,t[28]=n),u=n;break bb0}}t[0]=a,t[1]=c,t[2]=i?.available_slots,t[3]=i?.status,t[4]=s,t[5]=n,t[6]=u}else u=t[6];if(u!==Symbol.for(`react.early_return_sentinel`))return u},ut=e=>{let t=(0,R.c)(3),{record:n}=e,{token:r}=de(),i;if(t[0]!==n?.live_stat||t[1]!==r){let e=JSON.parse(n?.live_stat||`{}`)?.node?.disk??{},a=o(e.pct)||0,s=o(P(a,2)),c=r(s>80?`--color-error`:`--color-success`),l=we(e?.capacity,`auto`,{base:1e3})?.unit||`g`;i=(0,z.jsxs)(M,{direction:`column`,align:`end`,children:[(0,z.jsx)(F,{valueLabel:P(s,1)+` %`,percent:s,strokeColor:c,width:120}),!S(e)&&(0,z.jsxs)(A,{style:{fontSize:r(`--font-size-sm`)},children:[Te(e?.current,l)?.numberFixed,`\xA0/\xA0`,Te(e?.capacity,l)?.displayValue]})]}),t[0]=n?.live_stat,t[1]=r,t[2]=i}else i=t[2];return i},dt=e=>{let t=(0,R.c)(15),{value:n,record:r}=e,i;t[0]===r?.compute_plugins?i=t[1]:(i=JSON.parse(r?.compute_plugins||`{}`),t[0]=r?.compute_plugins,t[1]=i);let a=i,o;if(t[2]!==a?.cuda||t[3]!==r?.available_slots||t[4]!==r?.version||t[5]!==n){let e=JSON.parse(r?.available_slots||`{}`),i;t[7]===Symbol.for(`react.memo_cache_sentinel`)?(i={label:`Agent`},t[7]=i):i=t[7];let s=r?.version||``,c;t[8]===n?c=t[9]:(c=Se(`agent`,n),t[8]=n,t[9]=c);let l;t[10]!==s||t[11]!==c?(l=(0,z.jsx)(Ne,{values:[i,{label:s,variant:c}]}),t[10]=s,t[11]=c,t[12]=l):l=t[12];let u;t[13]===n?u=t[14]:(u=n&&n!==`ALIVE`?(0,z.jsx)(De,{variant:Se(`agent`,n),label:n}):null,t[13]=n,t[14]=u),o=(0,z.jsxs)(M,{direction:`column`,gap:`xxs`,align:`start`,children:[l,u,a?.cuda?(0,z.jsxs)(z.Fragment,{children:[a?.cuda?.cuda_version?(0,z.jsx)(Fe,{values:[{label:`CUDA`},{label:a?.cuda?.cuda_version,color:`green`}]}):(0,z.jsx)(je,{color:`green`,label:`CUDA Disabled`}),(0,z.jsx)(Fe,{values:[{label:`CUDA Plugin`},{label:a?.cuda?.version,color:`blue`}]}),x(f(e),`cuda.shares`)?(0,z.jsx)(je,{color:`blue`,label:`Fractional GPU™`}):null]}):null]}),t[2]=a?.cuda,t[3]=r?.available_slots,t[4]=r?.version,t[5]=n,t[6]=o}else o=t[6];return o},ft=e=>{let t=(0,R.c)(36),n,r,i,a,o,s;t[0]===e?(n=t[1],r=t[2],i=t[3],a=t[4],o=t[5],s=t[6]):({agentsFragment:n,onClickAgentName:o,onChangeOrder:a,customizeColumns:r,hiddenLiveStatKeys:i,...s}=e,t[0]=e,t[1]=n,t[2]=r,t[3]=i,t[4]=a,t[5]=o,t[6]=s);let{t:c}=ie(),{token:l}=de(),u=m(),d=(0,st.useFragment)($e,n),f;t[7]===c?f=t[8]:(f=c(`comp:AgentTable.Endpoint`),t[7]=c,t[8]=f);let p;t[9]===f?p=t[10]:(p=(0,z.jsxs)(z.Fragment,{children:[`ID / `,f]}),t[9]=f,t[10]=p);let h;t[11]===o?h=t[12]:(h=(e,t)=>(0,z.jsxs)(M,{direction:`column`,align:`start`,children:[o?(0,z.jsx)(Le,{type:`hover`,onClick:()=>{o(t)},children:e}):(0,z.jsx)(A,{children:e}),(0,z.jsx)(A,{color:`secondary`,children:t?.addr})]}),t[11]=o,t[12]=h);let g;if(t[13]!==u||t[14]!==r||t[15]!==i||t[16]!==c||t[17]!==p||t[18]!==h||t[19]!==l){let e;t[21]!==u||t[22]!==c?(e=(e,t)=>(0,z.jsxs)(M,{direction:`column`,align:`start`,children:[(0,z.jsx)(A,{children:(0,ot.default)(e).format(`ll LTS`)}),t?.status===`ALIVE`&&(0,z.jsx)(ze,{callback:()=>u.utils.elapsedTime(e,Date.now()),delay:1e3,render:e=>(0,z.jsx)(Ne,{values:[{label:c(`comp:AgentTable.Running`)},{label:e}]})})]}),t[21]=u,t[22]=c,t[23]=e):e=t[23];let n;t[24]===i?n=t[25]:(n=(e,t)=>(0,z.jsx)(H,{resetKeys:[e,t?.available_slots],children:(0,z.jsx)(lt,{value:e,record:t,hiddenLiveStatKeys:i})}),t[24]=i,t[25]=n);let a;t[26]===l?a=t[27]:(a=e=>(0,z.jsx)(M,{justify:`center`,children:e===!0?(0,z.jsx)(ce,{style:{color:l(`--color-success`),fontSize:l(`--font-size-xl`)},size:`1em`}):(0,z.jsx)(ue,{style:{color:l(`--color-text-disabled`),fontSize:l(`--font-size-xl`)},size:`1em`})}),t[26]=l,t[27]=a);let o=[{title:p,key:`row_id`,dataIndex:`row_id`,fixed:`left`,render:h,sortKey:`id`,sorter:V(`id`)},{title:c(`comp:AgentTable.Region`),key:`region`,dataIndex:`region`,sorter:V(`region`)},{title:c(`comp:AgentTable.Architecture`),key:`architecture`,dataIndex:`architecture`,sorter:V(`architecture`)},{title:c(`comp:AgentTable.Version`),key:`version`,dataIndex:`version`,defaultHidden:!0,sorter:V(`version`)},{title:c(`comp:AgentTable.Starts`),key:`first_contact`,dataIndex:`first_contact`,render:e,sorter:V(`first_contact`)},{title:c(`comp:AgentTable.LostAt`),key:`lost_at`,dataIndex:`lost_at`,defaultHidden:!0,render:tt,sorter:V(`lost_at`)},{title:c(`comp:AgentTable.Allocation`),key:`allocated_resources`,render:nt},{title:c(`comp:AgentTable.Utilization`),key:`live_stat`,dataIndex:`live_stat`,render:n},{title:c(`comp:AgentTable.DiskPerc`),key:`disk_pct`,render:rt},{title:c(`comp:AgentTable.ResourceGroup`),key:`scaling_group`,dataIndex:`scaling_group`,sorter:V(`scaling_group`)},{title:c(`comp:AgentTable.Status`),key:`status`,dataIndex:`status`,render:it,sorter:V(`status`)},{title:c(`comp:AgentTable.Schedulable`),key:`schedulable`,dataIndex:`schedulable`,render:a,sorter:V(`schedulable`)}];g=r?r(o):o,t[13]=u,t[14]=r,t[15]=i,t[16]=c,t[17]=p,t[18]=h,t[19]=l,t[20]=g}else g=t[20];let _=g,v;t[28]===Symbol.for(`react.memo_cache_sentinel`)?(v={x:`max-content`},t[28]=v):v=t[28];let y;t[29]===a?y=t[30]:(y=e=>{a?.(e||null)},t[29]=a,t[30]=y);let b;return t[31]!==d||t[32]!==_||t[33]!==y||t[34]!==s?(b=(0,z.jsx)(He,{scroll:v,...s,rowKey:at,dataSource:d,columns:_,onChangeOrder:y}),t[31]=d,t[32]=_,t[33]=y,t[34]=s,t[35]=b):b=t[35],b}})))()}var mt;function ht(){return(ht=t((()=>{mt=(function(){var e=[{kind:`Literal`,name:`first`,value:100},{kind:`Literal`,name:`offset`,value:0}],t={alias:null,args:null,kind:`ScalarField`,name:`count`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentConnection`,kind:`LinkedField`,name:`agent_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`AgentEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`AgentNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAIAgentTableFragment`}],storageKey:null}],storageKey:null},t],storageKey:`agent_nodes(first:100,offset:0)`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAIAgentTableStoriesQuery`,selections:[{alias:null,args:e,concreteType:`AgentConnection`,kind:`LinkedField`,name:`agent_nodes`,plural:!1,selections:[{alias:null,args:null,concreteType:`AgentEdge`,kind:`LinkedField`,name:`edges`,plural:!0,selections:[{alias:null,args:null,concreteType:`AgentNode`,kind:`LinkedField`,name:`node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`row_id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`addr`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`region`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`architecture`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`first_contact`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`occupied_slots`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`available_slots`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`live_stat`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`status`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`scaling_group`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`compute_plugins`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`version`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`schedulable`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`lost_at`,storageKey:null}],storageKey:null}],storageKey:null},t],storageKey:`agent_nodes(first:100,offset:0)`}]},params:{cacheID:`d411b518001a19dfaef437faaefa9a68`,id:null,metadata:{},name:`BAIAgentTableStoriesQuery`,operationKind:`query`,text:`query BAIAgentTableStoriesQuery {
  agent_nodes(offset: 0, first: 100) {
    edges {
      node {
        ...BAIAgentTableFragment
        id
      }
    }
    count
  }
}

fragment BAIAgentTableFragment on AgentNode {
  id
  row_id
  addr
  region
  architecture
  first_contact
  occupied_slots
  available_slots
  live_stat
  status
  scaling_group
  compute_plugins
  version
  schedulable
  lost_at
}
`}}})(),mt.hash=`c18fa3690ef39135a96d3bbca6af1bdf`})))()}function gt(e){return e?.node}function _t(e){return!!e}var vt,U,yt,W,bt,xt,St,G,K,q,J,Y,X,Z,Q,$,Ct;function wt(){return(wt=t((()=>{ht(),vt=ne(),qe(),Ue(),Oe(),_e(),te(),pt(),U=n(),yt=xe(),W=re(),{mockClientPromise:bt,mockAnonymousClientFactory:xt}=Ke(),St={title:`Fragments/BAIAgentTable`,component:ft,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIAgentTable** is a specialized table component for displaying Backend.AI agent information with Relay GraphQL integration.\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `agentsFragment` | `BAIAgentTableFragment$key` | - | GraphQL fragment reference (required) |\n| `onClickAgentName` | `(agent: AgentNodeInList) => void` | - | Callback when agent name is clicked |\n| `onChangeOrder` | `(order: string \\| undefined) => void` | - | Callback for sorting with typed order values |\n| `customizeColumns` | `(baseColumns: BAIColumnType[]) => BAIColumnType[]` | - | Function to customize table columns |\n\n## Available Sorter Keys\n- `id` (the ID column renders `row_id` but the server orders by `id`)\n- `first_contact`\n- `scaling_group`\n- `status`\n- `schedulable`\n- `region`\n- `version`\n- `lost_at`\n\nUse with prefix `-` for descending order (e.g., `'-first_contact'`).\nThe list mirrors `_queryorder_colmap` of the graphene `agent_nodes` resolver.\n\n## Pre-configured Columns\n- **ID / Endpoint**: Agent row ID and address\n- **Region**: Agent region\n- **Architecture**: CPU architecture (no server order key, so not sortable)\n- **Version**: Agent version — `defaultHidden`; the status cell already prints it, so the column exists to make the `version` ordering reachable\n- **Starts**: First contact time and running duration\n- **Lost At**: When the agent was lost — `defaultHidden`; only meaningful on terminated agents, and makes the `lost_at` ordering reachable\n- **Allocation**: Resource allocation (CPU, memory, GPU, etc.) with progress bars\n- **Utilization**: Live resource utilization statistics\n- **Disk %**: Disk usage percentage\n- **Resource Group**: Scaling group name\n- **Status**: Agent status, CUDA version, plugin info\n- **Schedulable**: Whether agent can schedule new sessions\n\nHidden-by-default columns are opt-in through the table's column settings.\n\n## Customizing Columns\n`customizeColumns` receives the base array and its return value is used verbatim.\nMatch entries on `column.key`, never by index — the base list grows, and an index\nslice silently drops whichever column moved into the gap.\n\nFor other props (loading, pagination, etc.), refer to [BAITable](?path=/docs/table-baitable--docs).\n        "}}},argTypes:{agentsFragment:{control:!1,description:`GraphQL fragment reference for agent data`,table:{type:{summary:`BAIAgentTableFragment$key`}}},onClickAgentName:{action:`agent-name-clicked`,description:`Callback when agent name is clicked`,table:{type:{summary:`(agent: AgentNodeInList) => void`}}},onChangeOrder:{action:`order-changed`,description:`Callback for sorting with typed order values`,table:{type:{summary:`(order: string | undefined) => void`}}},customizeColumns:{control:!1,description:`Function to customize table columns`,table:{type:{summary:`(baseColumns: BAIColumnType[]) => BAIColumnType[]`}}}},decorators:[(e,t)=>{let n=t.globals.locale||`en`,r=Ge[n]||Ge.en;return(0,W.jsx)(ge,{locale:r,clientPromise:bt,anonymousClientFactory:xt,children:(0,W.jsx)(k,{deviceMetaData:We,children:(0,W.jsx)(e,{})})})}]},G=e=>{let t=(0,vt.c)(13),{onClickAgentName:n,onChangeOrder:r,customizeColumns:i,loading:a,order:o}=e,s;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(s={},t[0]=s):s=t[0];let{agent_nodes:c}=(0,yt.useLazyLoadQuery)(mt,s),l;t[1]===c?.edges?l=t[2]:(l=c?.edges.map(gt).filter(_t)??[],t[1]=c?.edges,t[2]=l);let u=l,d=c?.count??0,f;t[3]===d?f=t[4]:(f={total:d,pageSize:10},t[3]=d,t[4]=f);let p;return t[5]!==u||t[6]!==i||t[7]!==a||t[8]!==r||t[9]!==n||t[10]!==o||t[11]!==f?(p=(0,W.jsx)(ft,{agentsFragment:u,onClickAgentName:n,onChangeOrder:r,customizeColumns:i,loading:a,order:o,pagination:f}),t[5]=u,t[6]=i,t[7]=a,t[8]=r,t[9]=n,t[10]=o,t[11]=f,t[12]=p):p=t[12],p},K=(e,t={})=>({id:`agent-${e}`,row_id:`agent-00${e}`,addr:`192.168.1.${100+e}:6001`,region:e%2==0?`us-west-2`:`us-east-1`,architecture:`x86_64`,first_contact:new Date(Date.now()-e*24*60*60*1e3).toISOString(),occupied_slots:JSON.stringify({cpu:`4`,mem:`8589934592`,"cuda.device":`1`}),available_slots:JSON.stringify({cpu:`16`,mem:`34359738368`,"cuda.device":`2`,"cuda.shares":`2.0`}),live_stat:JSON.stringify({node:{cpu_util:{current:25.5+e*5,capacity:100,pct:25.5+e*5},mem:{current:`8589934592`,capacity:`34359738368`,pct:`25`},disk:{current:`107374182400`,capacity:`536870912000`,pct:`20`},net_rx:{current:`1048576`},net_tx:{current:`524288`},cuda_util:{current:`50`,capacity:`100`},cuda_mem:{current:`4294967296`,capacity:`8589934592`,pct:`50`}},devices:{cpu_util:{0:25.5,1:30,2:20,3:28.5}}}),status:`ALIVE`,scaling_group:`default`,compute_plugins:JSON.stringify({cuda:{version:`12.0.1`,cuda_version:`12.0`}}),version:`24.03.0`,schedulable:!0,lost_at:null,...t}),q={name:`Basic`,parameters:{docs:{description:{story:`Basic agent table displaying multiple agents with their resource allocations, utilization, and status.`}}},render:e=>(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1)},{node:K(2,{status:`TERMINATED`})},{node:K(3)},{node:K(4,{schedulable:!1})},{node:K(5)}],count:5}})},children:(0,W.jsx)(G,{...e})})},J={name:`ClickableAgentNames`,parameters:{docs:{description:{story:`Demonstrates clickable agent names. Click on any agent ID to trigger the callback.`}}},render:()=>{let[e,t]=(0,U.useState)(null);return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16},children:[(0,W.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.row_id:`None`]}),(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1)},{node:K(2)},{node:K(3)}],count:3}})},children:(0,W.jsx)(G,{onClickAgentName:e=>{t(e)}})})]})}},Y={name:`CustomColumns`,parameters:{docs:{description:{story:`Demonstrates column customization by adding an actions column at the beginning of the table.`}}},render:()=>(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1)},{node:K(2)},{node:K(3)}],count:3}})},children:(0,W.jsx)(G,{customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,t)=>(0,W.jsx)(ke,{size:`small`,onClick:()=>alert(`Managing agent: ${t.row_id}`),children:`Manage`})},...e]})})},X={name:`LoadingState`,parameters:{docs:{description:{story:`Shows the agent table in a loading state with reduced opacity.`}}},render:()=>(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1)},{node:K(2)}],count:2}})},children:(0,W.jsx)(G,{loading:!0})})},Z={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the agent table when no agents are available.`}}},render:()=>(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[],count:0}})},children:(0,W.jsx)(G,{})})},Q={name:`DifferentStatuses`,parameters:{docs:{description:{story:`Displays agents with different statuses to show how the table renders each state.`}}},render:()=>(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1,{status:`ALIVE`,schedulable:!0})},{node:K(2,{status:`TERMINATED`,schedulable:!1})},{node:K(3,{status:`ALIVE`,schedulable:!1})},{node:K(4,{status:`LOST`,schedulable:!1})}],count:4}})},children:(0,W.jsx)(G,{})})},$={name:`RealWorldUsage`,parameters:{docs:{description:{story:`Demonstrates a realistic use case combining clickable agent names, sorting, and custom columns.`}}},render:()=>{let[e,t]=(0,U.useState)(null),[n,r]=(0,U.useState)(`-first_contact`);return(0,W.jsxs)(`div`,{children:[(0,W.jsxs)(`div`,{style:{marginBottom:16,padding:12,background:`#f5f5f5`,borderRadius:4},children:[(0,W.jsxs)(`div`,{children:[(0,W.jsx)(`strong`,{children:`Selected Agent:`}),` `,e?e.row_id:`None`]}),(0,W.jsxs)(`div`,{children:[(0,W.jsx)(`strong`,{children:`Sort Order:`}),` `,n||`None`]})]}),(0,W.jsx)(I,{mockResolvers:{Query:()=>({agent_nodes:{edges:[{node:K(1)},{node:K(2,{status:`TERMINATED`})},{node:K(3)},{node:K(4,{schedulable:!1})},{node:K(5)},{node:K(6)}],count:6}})},children:(0,W.jsx)(G,{order:n,onClickAgentName:e=>t(e),onChangeOrder:e=>r(e),customizeColumns:e=>[{key:`actions`,title:`Actions`,fixed:`left`,width:100,render:(e,n)=>(0,W.jsx)(ke,{size:`small`,type:`link`,onClick:()=>t(n),children:`Select`})},...e]})})]})}},Ct=[`Default`,`WithClickableAgentNames`,`WithCustomColumns`,`Loading`,`Empty`,`DifferentStatuses`,`RealWorldExample`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic agent table displaying multiple agents with their resource allocations, utilization, and status.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      agent_nodes: {
        edges: [{
          node: generateMockAgent(1)
        }, {
          node: generateMockAgent(2, {
            status: 'TERMINATED'
          })
        }, {
          node: generateMockAgent(3)
        }, {
          node: generateMockAgent(4, {
            schedulable: false
          })
        }, {
          node: generateMockAgent(5)
        }],
        count: 5
      }
    })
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
    const [selectedAgent, setSelectedAgent] = useState<AgentNodeInList | null>(null);
    return <div>
        <div style={{
        marginBottom: 16
      }}>
          <strong>Selected Agent:</strong>{' '}
          {selectedAgent ? selectedAgent.row_id : 'None'}
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          agent_nodes: {
            edges: [{
              node: generateMockAgent(1)
            }, {
              node: generateMockAgent(2)
            }, {
              node: generateMockAgent(3)
            }],
            count: 3
          }
        })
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
    Query: () => ({
      agent_nodes: {
        edges: [{
          node: generateMockAgent(1)
        }, {
          node: generateMockAgent(2)
        }, {
          node: generateMockAgent(3)
        }],
        count: 3
      }
    })
  }}>
      <QueryResolver customizeColumns={baseColumns => [{
      key: 'actions',
      title: 'Actions',
      fixed: 'left',
      width: 100,
      render: (_value, record) => <BAIButton size="small" onClick={() => alert(\`Managing agent: \${record.row_id}\`)}>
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
    Query: () => ({
      agent_nodes: {
        edges: [{
          node: generateMockAgent(1)
        }, {
          node: generateMockAgent(2)
        }],
        count: 2
      }
    })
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
    Query: () => ({
      agent_nodes: {
        edges: [],
        count: 0
      }
    })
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
    Query: () => ({
      agent_nodes: {
        edges: [{
          node: generateMockAgent(1, {
            status: 'ALIVE',
            schedulable: true
          })
        }, {
          node: generateMockAgent(2, {
            status: 'TERMINATED',
            schedulable: false
          })
        }, {
          node: generateMockAgent(3, {
            status: 'ALIVE',
            schedulable: false
          })
        }, {
          node: generateMockAgent(4, {
            status: 'LOST',
            schedulable: false
          })
        }],
        count: 4
      }
    })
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
    const [selectedAgent, setSelectedAgent] = useState<AgentNodeInList | null>(null);
    const [order, setOrder] = useState<string | undefined>('-first_contact');
    return <div>
        <div style={{
        marginBottom: 16,
        padding: 12,
        background: '#f5f5f5',
        borderRadius: 4
      }}>
          <div>
            <strong>Selected Agent:</strong>{' '}
            {selectedAgent ? selectedAgent.row_id : 'None'}
          </div>
          <div>
            <strong>Sort Order:</strong> {order || 'None'}
          </div>
        </div>
        <RelayResolver mockResolvers={{
        Query: () => ({
          agent_nodes: {
            edges: [{
              node: generateMockAgent(1)
            }, {
              node: generateMockAgent(2, {
                status: 'TERMINATED'
              })
            }, {
              node: generateMockAgent(3)
            }, {
              node: generateMockAgent(4, {
                schedulable: false
              })
            }, {
              node: generateMockAgent(5)
            }, {
              node: generateMockAgent(6)
            }],
            count: 6
          }
        })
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
}`,...$.parameters?.docs?.source},description:{story:`Real-world example combining multiple features.`,...$.parameters?.docs?.description}}}})))()}wt();export{q as Default,Q as DifferentStatuses,Z as Empty,X as Loading,$ as RealWorldExample,J as WithClickableAgentNames,Y as WithCustomColumns,Ct as __namedExportsOrder,St as default};