import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./toString-DisgP18h.js";import{n as r,t as i}from"./isEmpty-SRC6Jtfi.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-BToHvs1q.js";import{t as c}from"./compiler-runtime-DU4U6aph.js";import{t as l}from"./react-relay-CDKBZFrB.js";import{n as u,r as d}from"./astryxTagVariant-BBLuIuJu.js";import{a as f}from"./helper-Cr8zGYIh.js";import{n as p,t as m}from"./Token-C31gjkPZ.js";import{n as h,t as g}from"./RelayResolver-BK8h-MjU.js";function _(e){return t(e).toUpperCase()}function v(){return(v=e((()=>{n()})))()}var y,b;function x(){return(x=e((()=>{y={INTERACTIVE:`comp:BAISessionTypeToken.Interactive`,BATCH:`comp:BAISessionTypeToken.Batch`,INFERENCE:`comp:BAISessionTypeToken.Inference`,SYSTEM:`comp:BAISessionTypeToken.System`},b=(e,t)=>{let n=y[t];return n?e(n):t}})))()}var S;function C(){return(C=e((()=>{S={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`sessionType`,storageKey:null}],type:`Session`,abstractKey:null},S.hash=`b6a44515b3d95685d979079ed72f0d42`})))()}var w,T,E,D;function O(){return(O=e((()=>{C(),w=c(),u(),f(),x(),s(),p(),i(),v(),T=l(),E=a(),D=e=>{"use memo";let t=(0,w.c)(10),{sessionFrgmt:n}=e,{t:i}=o(),a=(0,T.useFragment)(S,n);if(r(a.sessionType)){let e;return t[0]===Symbol.for(`react.memo_cache_sentinel`)?(e=(0,E.jsx)(E.Fragment,{children:`-`}),t[0]=e):e=t[0],e}let s,c,l;if(t[1]!==a.sessionType||t[2]!==i){let e=_(a.sessionType||``);s=m,c=d(`sessionType`,e),l=b(i,e),t[1]=a.sessionType,t[2]=i,t[3]=s,t[4]=c,t[5]=l}else s=t[3],c=t[4],l=t[5];let u;return t[6]!==s||t[7]!==c||t[8]!==l?(u=(0,E.jsx)(s,{color:c,label:l}),t[6]=s,t[7]=c,t[8]=l,t[9]=u):u=t[9],u}})))()}var k;function A(){return(A=e((()=>{k=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-0000-0000-000000000000`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionTypeTokenFragment`}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`sessionType`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}]},params:{cacheID:`95bd41b1eac6effb6b65dbfa80d4d8da`,id:null,metadata:{},name:`BAISessionTypeTokenStoriesQuery`,operationKind:`query`,text:`query BAISessionTypeTokenStoriesQuery {
  session(id: "00000000-0000-0000-0000-000000000000") {
    ...BAISessionTypeTokenFragment
    id
  }
}

fragment BAISessionTypeTokenFragment on Session {
  sessionType
}
`}}})(),k.hash=`4f0c189f0af984a3b71882614376486d`})))()}var j,M,N,P,F,I,L,R;function z(){return(z=e((()=>{A(),h(),O(),j=l(),M=a(),N={title:`Fragments/BAISessionTypeToken`,component:D,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{sessionFrgmt:{control:!1,description:`Relay fragment reference for session data (contains type field)`,table:{type:{summary:`BAISessionTypeTokenFragment$key`}}}}},P=()=>{let{session:e}=(0,j.useLazyLoadQuery)(k,{});return e&&(0,M.jsx)(D,{sessionFrgmt:e})},F={name:`Basic`,parameters:{docs:{description:{story:`Displays an INTERACTIVE session type token in blue.`}}},render:()=>(0,M.jsx)(g,{mockResolvers:{Session:()=>({sessionType:`INTERACTIVE`})},children:(0,M.jsx)(P,{})})},I={name:`BATCH`,parameters:{docs:{description:{story:`Displays a BATCH session type token in cyan.`}}},render:()=>(0,M.jsx)(g,{mockResolvers:{Session:()=>({sessionType:`BATCH`})},children:(0,M.jsx)(P,{})})},L={name:`INFERENCE`,parameters:{docs:{description:{story:`Displays an INFERENCE session type token in purple.`}}},render:()=>(0,M.jsx)(g,{mockResolvers:{Session:()=>({sessionType:`INFERENCE`})},children:(0,M.jsx)(P,{})})},R=[`Default`,`Batch`,`Inference`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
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
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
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
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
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
}`,...L.parameters?.docs?.source}}}})))()}z();export{I as Batch,F as Default,L as Inference,R as __namedExportsOrder,N as default};