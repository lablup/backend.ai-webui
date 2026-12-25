import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./toString-DisgP18h.js";import{n as r,t as i}from"./isEmpty-SRC6Jtfi.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-CR2mSYWP.js";import{t as c}from"./compiler-runtime-DU4U6aph.js";import{t as l}from"./react-relay-CDKBZFrB.js";import{r as u}from"./astryxTagVariant-CHy51ES4.js";import{s as d}from"./helper-CflGUxlz.js";import{n as f,t as p}from"./Token-C2_nwo4Y.js";import{n as m,t as h}from"./RelayResolver-BK8h-MjU.js";function g(e){return t(e).toUpperCase()}function _(){return(_=e((()=>{n()})))()}var v,y;function b(){return(b=e((()=>{v={INTERACTIVE:`comp:BAISessionTypeToken.Interactive`,BATCH:`comp:BAISessionTypeToken.Batch`,INFERENCE:`comp:BAISessionTypeToken.Inference`,SYSTEM:`comp:BAISessionTypeToken.System`},y=(e,t)=>{let n=v[t];return n?e(n):t}})))()}var x;function S(){return(S=e((()=>{x={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`sessionType`,storageKey:null}],type:`Session`,abstractKey:null},x.hash=`b6a44515b3d95685d979079ed72f0d42`})))()}var C,w,T,E;function D(){return(D=e((()=>{S(),C=c(),d(),b(),s(),f(),i(),_(),w=l(),T=a(),E=e=>{"use memo";let t=(0,C.c)(10),{sessionFrgmt:n}=e,{t:i}=o(),a=(0,w.useFragment)(x,n);if(r(a.sessionType)){let e;return t[0]===Symbol.for(`react.memo_cache_sentinel`)?(e=(0,T.jsx)(T.Fragment,{children:`-`}),t[0]=e):e=t[0],e}let s,c,l;if(t[1]!==a.sessionType||t[2]!==i){let e=g(a.sessionType||``);s=p,c=u(`sessionType`,e),l=y(i,e),t[1]=a.sessionType,t[2]=i,t[3]=s,t[4]=c,t[5]=l}else s=t[3],c=t[4],l=t[5];let d;return t[6]!==s||t[7]!==c||t[8]!==l?(d=(0,T.jsx)(s,{color:c,label:l}),t[6]=s,t[7]=c,t[8]=l,t[9]=d):d=t[9],d}})))()}var O;function k(){return(k=e((()=>{O=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-0000-0000-000000000000`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionTypeTokenFragment`}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`sessionType`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}]},params:{cacheID:`95bd41b1eac6effb6b65dbfa80d4d8da`,id:null,metadata:{},name:`BAISessionTypeTokenStoriesQuery`,operationKind:`query`,text:`query BAISessionTypeTokenStoriesQuery {
  session(id: "00000000-0000-0000-0000-000000000000") {
    ...BAISessionTypeTokenFragment
    id
  }
}

fragment BAISessionTypeTokenFragment on Session {
  sessionType
}
`}}})(),O.hash=`4f0c189f0af984a3b71882614376486d`})))()}var A,j,M,N,P,F,I,L;function R(){return(R=e((()=>{k(),m(),D(),A=l(),j=a(),M={title:`Fragments/BAISessionTypeToken`,component:E,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAISessionTypeToken** is a Relay fragment component that displays a coloured Token for session types.

## Features
- Colour-coded tokens based on session type
- Supports three session types: INTERACTIVE, BATCH, INFERENCE
- Shows the translated session type name
- Uses GraphQL fragment for data fetching

## Session Type Colors
| Type | Color | Description |
|------|-------|-------------|
| INTERACTIVE | geekblue | Interactive sessions |
| BATCH | cyan | Batch processing sessions |
| INFERENCE | purple | Inference sessions |

## Props
| Name | Type | Description |
|------|------|-------------|
| \`sessionFrgmt\` | \`BAISessionTypeTokenFragment$key\` | Relay fragment reference containing session type |
        `}}},argTypes:{sessionFrgmt:{control:!1,description:`Relay fragment reference for session data (contains type field)`,table:{type:{summary:`BAISessionTypeTokenFragment$key`}}}}},N=()=>{let{session:e}=(0,A.useLazyLoadQuery)(O,{});return e&&(0,j.jsx)(E,{sessionFrgmt:e})},P={name:`Basic`,parameters:{docs:{description:{story:`Displays an INTERACTIVE session type token in blue.`}}},render:()=>(0,j.jsx)(h,{mockResolvers:{Session:()=>({sessionType:`INTERACTIVE`})},children:(0,j.jsx)(N,{})})},F={name:`BATCH`,parameters:{docs:{description:{story:`Displays a BATCH session type token in cyan.`}}},render:()=>(0,j.jsx)(h,{mockResolvers:{Session:()=>({sessionType:`BATCH`})},children:(0,j.jsx)(N,{})})},I={name:`INFERENCE`,parameters:{docs:{description:{story:`Displays an INFERENCE session type token in purple.`}}},render:()=>(0,j.jsx)(h,{mockResolvers:{Session:()=>({sessionType:`INFERENCE`})},children:(0,j.jsx)(N,{})})},L=[`Default`,`Batch`,`Inference`],P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Displays an INTERACTIVE session type token in blue.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Session: () => ({
        sessionType: 'INTERACTIVE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'BATCH',
  parameters: {
    docs: {
      description: {
        story: 'Displays a BATCH session type token in cyan.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Session: () => ({
        sessionType: 'BATCH'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'INFERENCE',
  parameters: {
    docs: {
      description: {
        story: 'Displays an INFERENCE session type token in purple.'
      }
    }
  },
  render: () => {
    return <RelayResolver mockResolvers={{
      Session: () => ({
        sessionType: 'INFERENCE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...I.parameters?.docs?.source}}}})))()}R();export{F as Batch,P as Default,I as Inference,L as __namedExportsOrder,M as default};