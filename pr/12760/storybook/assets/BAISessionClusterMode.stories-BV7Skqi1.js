import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{i as t,n,r,t as i}from"./toString-DisgP18h.js";import{n as a,t as o}from"./toInteger-CZy_sk2Z.js";import{n as s,t as c}from"./_baseClamp-0SOjR14e.js";import{n as l,t as u}from"./isNil-DEmCxAIe.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as f,t as p}from"./useBAIi18n-CQvU1gtM.js";import{n as m,t as h}from"./Text-CNh_iJdY.js";import{n as g,t as _}from"./BAIFlex-DnaoYTJ1.js";import{t as v}from"./react-relay-CDKBZFrB.js";import{n as y,t as b}from"./Token-C31gjkPZ.js";import{n as x,t as S}from"./RelayResolver-BK8h-MjU.js";function C(e,t,i){return e=n(e),i=i==null?0:c(a(i),0,e.length),t=r(t),e.slice(i,i+t.length)==t}function w(){return(w=e((()=>{s(),t(),o(),i()})))()}var T;function E(){return(E=e((()=>{T={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionClusterModeFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`clusterMode`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`clusterSize`,storageKey:null}],type:`Session`,abstractKey:null},T.hash=`77fa8d8308d4eeff4f8eacd176cdfa90`})))()}var D,O,k;function A(){return(A=e((()=>{E(),p(),m(),y(),u(),w(),D=v(),O=d(),k=({sessionFrgmt:e,clusterMode:t,clusterSize:n,showSize:r=!0,mode:i=`text`})=>{let{t:a}=f(),o=(0,D.useFragment)(T,e??null),s=t??o?.clusterMode,c=n??o?.clusterSize,u=r&&!l(c),d=C(s?.toUpperCase()||``,`SINGLE`)?a(`comp:BAISessionClusterMode.SingleNodeShort`):C(s?.toUpperCase()||``,`MULTI`)?a(`comp:BAISessionClusterMode.MultiNodeShort`):`-`;return i===`text`?(0,O.jsxs)(h,{children:[d,u&&(0,O.jsxs)(O.Fragment,{children:[`\xA0`,(0,O.jsxs)(h,{color:`secondary`,children:[`(`,c,`)`]})]})]}):(0,O.jsx)(b,{label:u?`${d} × ${c}`:d})}})))()}var j;function M(){return(M=e((()=>{j=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-0000-0000-000000000000`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionClusterModeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionClusterModeFragment`}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionClusterModeStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`clusterMode`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`clusterSize`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}]},params:{cacheID:`6083a616a0f4aea11eebfdff0f87a19e`,id:null,metadata:{},name:`BAISessionClusterModeStoriesQuery`,operationKind:`query`,text:`query BAISessionClusterModeStoriesQuery {
  session(id: "00000000-0000-0000-0000-000000000000") {
    ...BAISessionClusterModeFragment
    id
  }
}

fragment BAISessionClusterModeFragment on Session {
  clusterMode
  clusterSize
}
`}}})(),j.hash=`bedba668fd0fcd4b93980baba21e50f5`})))()}var N,P,F,I,L,R,z,B,V,H;function U(){return(U=e((()=>{M(),x(),g(),A(),N=v(),P=d(),F={title:`Fragments/BAISessionClusterMode`,component:k,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{showSize:{control:{type:`boolean`},description:`Whether to show cluster size`,table:{type:{summary:`boolean`},defaultValue:{summary:`true`}}},mode:{control:{type:`radio`},options:[`text`,`tag`],description:`Display mode`,table:{type:{summary:`text | tag`},defaultValue:{summary:`tag`}}},sessionFrgmt:{control:!1,description:`Relay fragment reference for session`}}},I=e=>{let{session:t}=(0,N.useLazyLoadQuery)(j,{});return t&&(0,P.jsx)(k,{sessionFrgmt:t,...e})},L={name:`Basic`,args:{showSize:!0,mode:`text`},parameters:{docs:{description:{story:`Displays a single-node cluster session in text mode.`}}},render:({showSize:e,mode:t})=>(0,P.jsx)(S,{mockResolvers:{Session:()=>({clusterMode:`SINGLE_NODE`,clusterSize:1})},children:(0,P.jsx)(I,{showSize:e,mode:t})})},R={args:{showSize:!0,mode:`text`},parameters:{docs:{description:{story:`Displays a multi-node cluster session with 4 nodes.`}}},render:({showSize:e,mode:t})=>(0,P.jsx)(S,{mockResolvers:{Session:()=>({clusterMode:`MULTI_NODE`,clusterSize:4})},children:(0,P.jsx)(I,{showSize:e,mode:t})})},z={args:{showSize:!0,mode:`tag`},parameters:{docs:{description:{story:`Displays cluster mode as a Token instead of plain text.`}}},render:({showSize:e,mode:t})=>(0,P.jsx)(S,{mockResolvers:{Session:()=>({clusterMode:`MULTI_NODE`,clusterSize:8})},children:(0,P.jsx)(I,{showSize:e,mode:t})})},B={args:{showSize:!1,mode:`text`},parameters:{docs:{description:{story:`Displays cluster mode without showing the cluster size.`}}},render:({showSize:e,mode:t})=>(0,P.jsx)(S,{mockResolvers:{Session:()=>({clusterMode:`MULTI_NODE`,clusterSize:4})},children:(0,P.jsx)(I,{showSize:e,mode:t})})},V={parameters:{docs:{description:{story:`Displays all combinations of cluster modes and display options.`}}},render:()=>(0,P.jsx)(_,{direction:`column`,gap:`md`,align:`start`,children:[{label:`Single-node (text)`,cluster_mode:`SINGLE`,cluster_size:1,mode:`text`,showSize:!0},{label:`Multi-node (text)`,cluster_mode:`MULTI`,cluster_size:4,mode:`text`,showSize:!0},{label:`Single-node (tag)`,cluster_mode:`SINGLE`,cluster_size:1,mode:`tag`,showSize:!0},{label:`Multi-node (tag)`,cluster_mode:`MULTI`,cluster_size:8,mode:`tag`,showSize:!0},{label:`Multi-node (no size)`,cluster_mode:`MULTI`,cluster_size:4,mode:`text`,showSize:!1}].map((e,t)=>(0,P.jsx)(S,{mockResolvers:{Session:()=>({clusterMode:e.cluster_mode,clusterSize:e.cluster_size})},children:(0,P.jsxs)(_,{direction:`row`,gap:`md`,align:`center`,children:[(0,P.jsx)(`div`,{style:{width:180},children:(0,P.jsxs)(`strong`,{children:[e.label,`:`]})}),(0,P.jsx)(I,{mode:e.mode,showSize:e.showSize})]})},t))})},H=[`Default`,`MultiNode`,`TagMode`,`WithoutSize`,`AllVariants`],L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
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
    Session: () => ({
      clusterMode: 'SINGLE_NODE',
      clusterSize: 1
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...L.parameters?.docs?.source},description:{story:`Default story showing single-node cluster in text mode.`,...L.parameters?.docs?.description}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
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
    Session: () => ({
      clusterMode: 'MULTI_NODE',
      clusterSize: 4
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...R.parameters?.docs?.source},description:{story:`Story showing multi-node cluster.`,...R.parameters?.docs?.description}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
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
    Session: () => ({
      clusterMode: 'MULTI_NODE',
      clusterSize: 8
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...z.parameters?.docs?.source},description:{story:`Story showing tag mode display.`,...z.parameters?.docs?.description}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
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
    Session: () => ({
      clusterMode: 'MULTI_NODE',
      clusterSize: 4
    })
  }}>
      <QueryResolver showSize={showSize} mode={mode} />
    </RelayResolver>
}`,...B.parameters?.docs?.source},description:{story:`Story showing cluster mode without size.`,...B.parameters?.docs?.description}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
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
        Session: () => ({
          clusterMode: variant.cluster_mode,
          clusterSize: variant.cluster_size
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
}`,...V.parameters?.docs?.source},description:{story:`Story showing all variants together.`,...V.parameters?.docs?.description}}}})))()}U();export{V as AllVariants,L as Default,R as MultiNode,z as TagMode,B as WithoutSize,H as __namedExportsOrder,F as default};