import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./isNil-DEmCxAIe.js";import{n as r,t as i}from"./startsWith-BZkDi8PB.js";import{t as a}from"./compiler-runtime-DU4U6aph.js";import{t as o}from"./jsx-runtime-MKhVqBIO.js";import{n as s,t as c}from"./useBAIi18n-BWXLxPh2.js";import{n as l,t as u}from"./Text-BYGohqEv.js";import{n as d,t as f}from"./BAIFlex-Bj0wA43N.js";import{t as p}from"./react-relay-BQkexfz5.js";import{n as m,t as h}from"./Token-DgXKKuKE.js";import{n as g,t as _}from"./RelayResolver-BB7zflQJ.js";var v;function y(){return(y=e((()=>{v={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionClusterModeFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`cluster_mode`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`cluster_size`,storageKey:null}],type:`ComputeSessionNode`,abstractKey:null},v.hash=`90b43e862e9e63218f96dbf3067af0ff`})))()}var b,x,S,C;function w(){return(w=e((()=>{y(),b=a(),c(),l(),m(),n(),i(),x=p(),S=o(),C=e=>{let n=(0,b.c)(11),{sessionFrgmt:i,clusterMode:a,clusterSize:o,showSize:c,mode:l}=e,d=c===void 0||c,f=l===void 0?`text`:l,{t:p}=s(),m=(0,x.useFragment)(v,i??null),g=a??m?.cluster_mode,_=o??m?.cluster_size,y;n[0]!==_||n[1]!==d?(y=d&&!t(_),n[0]=_,n[1]=d,n[2]=y):y=n[2];let C=y,w;n[3]!==g||n[4]!==p?(w=r(g?.toUpperCase()||``,`SINGLE`)?p(`comp:BAISessionClusterMode.SingleNodeShort`):r(g?.toUpperCase()||``,`MULTI`)?p(`comp:BAISessionClusterMode.MultiNodeShort`):`-`,n[3]=g,n[4]=p,n[5]=w):w=n[5];let T=w,E;return n[6]!==C||n[7]!==f||n[8]!==T||n[9]!==_?(E=f===`text`?(0,S.jsxs)(u,{children:[T,C&&(0,S.jsxs)(S.Fragment,{children:[`\xA0`,(0,S.jsxs)(u,{color:`secondary`,children:[`(`,_,`)`]})]})]}):(0,S.jsx)(h,{label:C?`${T} × ${_}`:T}),n[6]=C,n[7]=f,n[8]=T,n[9]=_,n[10]=E):E=n[10],E}})))()}var T;function E(){return(E=e((()=>{T=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionClusterModeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionClusterModeFragment`}],storageKey:`compute_session_node(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionClusterModeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`cluster_mode`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`cluster_size`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`compute_session_node(id:"test-id")`}]},params:{cacheID:`683c58f5cc7d486c656a52c4682ec43e`,id:null,metadata:{},name:`BAISessionClusterModeStoriesQuery`,operationKind:`query`,text:`query BAISessionClusterModeStoriesQuery {
  compute_session_node(id: "test-id") {
    ...BAISessionClusterModeFragment
    id
  }
}

fragment BAISessionClusterModeFragment on ComputeSessionNode {
  cluster_mode
  cluster_size
}
`}}})(),T.hash=`cf1726a4d435182cb2fd3e04c772fb8c`})))()}var D,O,k,A,j,M,N,P,F,I,L;function R(){return(R=e((()=>{E(),D=a(),g(),d(),w(),O=p(),k=o(),A={title:`Fragments/BAISessionClusterMode`,component:C,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAISessionClusterMode** displays cluster mode information for compute sessions.

## Features
- Displays cluster mode (Single-node or Multi-node)
- Shows cluster size (number of nodes)
- Two display modes: text (default) or tag
- Optional cluster size visibility control
- Internationalized labels

## Usage
\`\`\`tsx
// Text mode (default)
<BAISessionClusterMode sessionFrgmt={session} />

// Tag mode
<BAISessionClusterMode sessionFrgmt={session} mode="tag" />

// Hide cluster size
<BAISessionClusterMode sessionFrgmt={session} showSize={false} />
\`\`\`

## Props
| Name | Type | Default | Description |
|------|------|---------|-------------|
| \`sessionFrgmt\` | \`BAISessionClusterModeFragment$key\` | - | Relay fragment reference for session |
| \`showSize\` | \`boolean\` | \`true\` | Whether to show cluster size |
| \`mode\` | \`'text' \\| 'tag'\` | \`'text'\` | Display mode |
        `}}},argTypes:{showSize:{control:{type:`boolean`},description:`Whether to show cluster size`,table:{type:{summary:`boolean`},defaultValue:{summary:`true`}}},mode:{control:{type:`radio`},options:[`text`,`tag`],description:`Display mode`,table:{type:{summary:`text | tag`},defaultValue:{summary:`tag`}}},sessionFrgmt:{control:!1,description:`Relay fragment reference for session`}}},j=e=>{let t=(0,D.c)(4),n;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(n={},t[0]=n):n=t[0];let{compute_session_node:r}=(0,O.useLazyLoadQuery)(T,n),i;return t[1]!==r||t[2]!==e?(i=r&&(0,k.jsx)(C,{sessionFrgmt:r,...e}),t[1]=r,t[2]=e,t[3]=i):i=t[3],i},M={name:`Basic`,args:{showSize:!0,mode:`text`},parameters:{docs:{description:{story:`Displays a single-node cluster session in text mode.`}}},render:({showSize:e,mode:t})=>(0,k.jsx)(_,{mockResolvers:{ComputeSessionNode:()=>({cluster_mode:`SINGLE`,cluster_size:1})},children:(0,k.jsx)(j,{showSize:e,mode:t})})},N={args:{showSize:!0,mode:`text`},parameters:{docs:{description:{story:`Displays a multi-node cluster session with 4 nodes.`}}},render:({showSize:e,mode:t})=>(0,k.jsx)(_,{mockResolvers:{ComputeSessionNode:()=>({cluster_mode:`MULTI`,cluster_size:4})},children:(0,k.jsx)(j,{showSize:e,mode:t})})},P={args:{showSize:!0,mode:`tag`},parameters:{docs:{description:{story:`Displays cluster mode as a Token instead of plain text.`}}},render:({showSize:e,mode:t})=>(0,k.jsx)(_,{mockResolvers:{ComputeSessionNode:()=>({cluster_mode:`MULTI`,cluster_size:8})},children:(0,k.jsx)(j,{showSize:e,mode:t})})},F={args:{showSize:!1,mode:`text`},parameters:{docs:{description:{story:`Displays cluster mode without showing the cluster size.`}}},render:({showSize:e,mode:t})=>(0,k.jsx)(_,{mockResolvers:{ComputeSessionNode:()=>({cluster_mode:`MULTI`,cluster_size:4})},children:(0,k.jsx)(j,{showSize:e,mode:t})})},I={parameters:{docs:{description:{story:`Displays all combinations of cluster modes and display options.`}}},render:()=>(0,k.jsx)(f,{direction:`column`,gap:`md`,align:`start`,children:[{label:`Single-node (text)`,cluster_mode:`SINGLE`,cluster_size:1,mode:`text`,showSize:!0},{label:`Multi-node (text)`,cluster_mode:`MULTI`,cluster_size:4,mode:`text`,showSize:!0},{label:`Single-node (tag)`,cluster_mode:`SINGLE`,cluster_size:1,mode:`tag`,showSize:!0},{label:`Multi-node (tag)`,cluster_mode:`MULTI`,cluster_size:8,mode:`tag`,showSize:!0},{label:`Multi-node (no size)`,cluster_mode:`MULTI`,cluster_size:4,mode:`text`,showSize:!1}].map((e,t)=>(0,k.jsx)(_,{mockResolvers:{ComputeSessionNode:()=>({cluster_mode:e.cluster_mode,cluster_size:e.cluster_size})},children:(0,k.jsxs)(f,{direction:`row`,gap:`md`,align:`center`,children:[(0,k.jsx)(`div`,{style:{width:180},children:(0,k.jsxs)(`strong`,{children:[e.label,`:`]})}),(0,k.jsx)(j,{mode:e.mode,showSize:e.showSize})]})},t))})},L=[`Default`,`MultiNode`,`TagMode`,`WithoutSize`,`AllVariants`],M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    showSize: true,
    mode: 'text'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays a single-node cluster session in text mode.'
      }
    }
  },
  render: ({
    showSize,
    mode
  }) => <RelayResolver mockResolvers={{
    ComputeSessionNode: () => ({
      cluster_mode: 'SINGLE',
      cluster_size: 1
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...M.parameters?.docs?.source},description:{story:`Default story showing single-node cluster in text mode.`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    showSize: true,
    mode: 'text'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays a multi-node cluster session with 4 nodes.'
      }
    }
  },
  render: ({
    showSize,
    mode
  }) => <RelayResolver mockResolvers={{
    ComputeSessionNode: () => ({
      cluster_mode: 'MULTI',
      cluster_size: 4
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...N.parameters?.docs?.source},description:{story:`Story showing multi-node cluster.`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    showSize: true,
    mode: 'tag'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays cluster mode as a Token instead of plain text.'
      }
    }
  },
  render: ({
    showSize,
    mode
  }) => <RelayResolver mockResolvers={{
    ComputeSessionNode: () => ({
      cluster_mode: 'MULTI',
      cluster_size: 8
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...P.parameters?.docs?.source},description:{story:`Story showing tag mode display.`,...P.parameters?.docs?.description}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  args: {
    showSize: false,
    mode: 'text'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays cluster mode without showing the cluster size.'
      }
    }
  },
  render: ({
    showSize,
    mode
  }) => <RelayResolver mockResolvers={{
    ComputeSessionNode: () => ({
      cluster_mode: 'MULTI',
      cluster_size: 4
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...F.parameters?.docs?.source},description:{story:`Story showing cluster mode without size.`,...F.parameters?.docs?.description}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays all combinations of cluster modes and display options.'
      }
    }
  },
  render: () => {
    const variants = [{
      label: 'Single-node (text)',
      cluster_mode: 'SINGLE',
      cluster_size: 1,
      mode: 'text' as const,
      showSize: true
    }, {
      label: 'Multi-node (text)',
      cluster_mode: 'MULTI',
      cluster_size: 4,
      mode: 'text' as const,
      showSize: true
    }, {
      label: 'Single-node (tag)',
      cluster_mode: 'SINGLE',
      cluster_size: 1,
      mode: 'tag' as const,
      showSize: true
    }, {
      label: 'Multi-node (tag)',
      cluster_mode: 'MULTI',
      cluster_size: 8,
      mode: 'tag' as const,
      showSize: true
    }, {
      label: 'Multi-node (no size)',
      cluster_mode: 'MULTI',
      cluster_size: 4,
      mode: 'text' as const,
      showSize: false
    }];
    return <BAIFlex direction="column" gap="md" align="start">
        {variants.map((variant, index) => <RelayResolver key={index} mockResolvers={{
        ComputeSessionNode: () => ({
          cluster_mode: variant.cluster_mode,
          cluster_size: variant.cluster_size
        })
      }}>
            <BAIFlex direction="row" gap="md" align="center">
              <div style={{
            width: 180
          }}>
                <strong>{variant.label}:</strong>
              </div>
              <QueryResolver mode={variant.mode} showSize={variant.showSize} />
            </BAIFlex>
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...I.parameters?.docs?.source},description:{story:`Story showing all variants together.`,...I.parameters?.docs?.description}}}})))()}R();export{I as AllVariants,M as Default,N as MultiNode,P as TagMode,F as WithoutSize,L as __namedExportsOrder,A as default};