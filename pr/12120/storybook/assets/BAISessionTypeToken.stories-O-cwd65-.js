import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./toString-DisgP18h.js";import{n as r,t as i}from"./isEmpty-SRC6Jtfi.js";import{t as a}from"./compiler-runtime-DU4U6aph.js";import{t as o}from"./jsx-runtime-MKhVqBIO.js";import{n as s,t as c}from"./useBAIi18n-C0CS344O.js";import{t as l}from"./react-relay-BQkexfz5.js";import{r as u}from"./astryxTagVariant-G-qTOScM.js";import{c as d}from"./helper-BwwspND3.js";import{n as f,t as p}from"./Token-DgXKKuKE.js";import{n as m,t as h}from"./RelayResolver-BB7zflQJ.js";function g(e){return t(e).toUpperCase()}function _(){return(_=e((()=>{n()})))()}var v,y;function b(){return(b=e((()=>{v={INTERACTIVE:`comp:BAISessionTypeToken.Interactive`,BATCH:`comp:BAISessionTypeToken.Batch`,INFERENCE:`comp:BAISessionTypeToken.Inference`,SYSTEM:`comp:BAISessionTypeToken.System`},y=(e,t)=>{let n=v[t];return n?e(n):t}})))()}var x;function S(){return(S=e((()=>{x={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null}],type:`ComputeSessionNode`,abstractKey:null},x.hash=`ad5858a78384baeaec4c29e369532a5b`})))()}var C,w,T,E;function D(){return(D=e((()=>{S(),C=a(),d(),b(),c(),f(),i(),_(),w=l(),T=o(),E=e=>{let t=(0,C.c)(10),{sessionFrgmt:n}=e,{t:i}=s(),a=(0,w.useFragment)(x,n);if(r(a.type)){let e;return t[0]===Symbol.for(`react.memo_cache_sentinel`)?(e=(0,T.jsx)(T.Fragment,{children:`-`}),t[0]=e):e=t[0],e}let o,c,l;if(t[1]!==a.type||t[2]!==i){let e=g(a.type||``);o=p,c=u(`sessionType`,e),l=y(i,e),t[1]=a.type,t[2]=i,t[3]=o,t[4]=c,t[5]=l}else o=t[3],c=t[4],l=t[5];let d;return t[6]!==o||t[7]!==c||t[8]!==l?(d=(0,T.jsx)(o,{color:c,label:l}),t[6]=o,t[7]=c,t[8]=l,t[9]=d):d=t[9],d}})))()}var O;function k(){return(k=e((()=>{O=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionTypeTokenFragment`}],storageKey:`compute_session_node(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionTypeTokenStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`type`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`compute_session_node(id:"test-id")`}]},params:{cacheID:`544efa84db4da8c4fc7b1f8ca5ac0492`,id:null,metadata:{},name:`BAISessionTypeTokenStoriesQuery`,operationKind:`query`,text:`query BAISessionTypeTokenStoriesQuery {
  compute_session_node(id: "test-id") {
    ...BAISessionTypeTokenFragment
    id
  }
}

fragment BAISessionTypeTokenFragment on ComputeSessionNode {
  type
}
`}}})(),O.hash=`52f3cae3481fbfb07ce4ad64aaafce18`})))()}var A,j,M,N,P,F,I,L,R;function z(){return(z=e((()=>{k(),A=a(),m(),D(),j=l(),M=o(),N={title:`Fragments/BAISessionTypeToken`,component:E,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{sessionFrgmt:{control:!1,description:`Relay fragment reference for session data (contains type field)`,table:{type:{summary:`BAISessionTypeTokenFragment$key`}}}}},P=()=>{let e=(0,A.c)(3),t;e[0]===Symbol.for(`react.memo_cache_sentinel`)?(t={},e[0]=t):t=e[0];let{compute_session_node:n}=(0,j.useLazyLoadQuery)(O,t),r;return e[1]===n?r=e[2]:(r=n&&(0,M.jsx)(E,{sessionFrgmt:n}),e[1]=n,e[2]=r),r},F={name:`Basic`,parameters:{docs:{description:{story:`Displays an INTERACTIVE session type token in blue.`}}},render:()=>(0,M.jsx)(h,{mockResolvers:{ComputeSessionNode:()=>({type:`INTERACTIVE`})},children:(0,M.jsx)(P,{})})},I={name:`BATCH`,parameters:{docs:{description:{story:`Displays a BATCH session type token in cyan.`}}},render:()=>(0,M.jsx)(h,{mockResolvers:{ComputeSessionNode:()=>({type:`BATCH`})},children:(0,M.jsx)(P,{})})},L={name:`INFERENCE`,parameters:{docs:{description:{story:`Displays an INFERENCE session type token in purple.`}}},render:()=>(0,M.jsx)(h,{mockResolvers:{ComputeSessionNode:()=>({type:`INFERENCE`})},children:(0,M.jsx)(P,{})})},R=[`Default`,`Batch`,`Inference`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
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
      ComputeSessionNode: () => ({
        type: 'INTERACTIVE'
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
      ComputeSessionNode: () => ({
        type: 'BATCH'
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
      ComputeSessionNode: () => ({
        type: 'INFERENCE'
      })
    }}>
        <QueryResolver />
      </RelayResolver>;
  }
}`,...L.parameters?.docs?.source}}}})))()}z();export{I as Batch,F as Default,L as Inference,R as __namedExportsOrder,N as default};