import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./map-CLZMgxwS.js";import{t as r}from"./jsx-runtime-MKhVqBIO.js";import{n as i,t as a}from"./useBAIi18n-CR2mSYWP.js";import{t as o}from"./compiler-runtime-DU4U6aph.js";import{t as s}from"./react-relay-CDKBZFrB.js";import{n as c,t as l}from"./BAISelect-CVM3jMpz.js";import{n as u,t as d}from"./RelayResolver-BK8h-MjU.js";var f;function p(){return(p=e((()=>{f=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`filter`}],t=[{alias:null,args:[{kind:`Variable`,name:`filter`,variableName:`filter`},{kind:`Literal`,name:`limit`,value:100},{kind:`Literal`,name:`orderBy`,value:[{name:`ASC`}]}],concreteType:`ResourceGroupPage`,kind:`LinkedField`,name:`adminResourceGroups`,plural:!1,selections:[{alias:null,args:null,concreteType:`ResourceGroup`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIResourceGroupSelectQuery`,selections:t,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIResourceGroupSelectQuery`,selections:t},params:{cacheID:`9e30e772811cbd8bf896bb23103458ff`,id:null,metadata:{},name:`BAIResourceGroupSelectQuery`,operationKind:`query`,text:`query BAIResourceGroupSelectQuery(
  $filter: AdminResourceGroupFilter
) {
  adminResourceGroups(filter: $filter, orderBy: [{name: ASC}], limit: 100) {
    items {
      id
      entityId
      name
    }
  }
}
`}}})(),f.hash=`18e2c3d6860273d8839be92b81a3a3e0`})))()}function m(e){return{label:e.name,value:e.entityId,resourceGroup:e.name}}var h,g,_,v,y;function b(){return(b=e((()=>{p(),h=o(),a(),c(),n(),g=s(),_=r(),v=e=>{"use memo";let t=(0,h.c)(4),n=e??null,r;t[0]===n?r=t[1]:(r={filter:n},t[0]=n,t[1]=r);let{adminResourceGroups:i}=(0,g.useLazyLoadQuery)(f,r),a;return t[2]===i?.items?a=t[3]:(a=i?.items??[],t[2]=i?.items,t[3]=a),a},y=e=>{"use memo";let n=(0,h.c)(11),r,a;n[0]===e?(r=n[1],a=n[2]):({filter:r,...a}=e,n[0]=e,n[1]=r,n[2]=a);let{t:o}=i(),s=v(r),c;n[3]===s?c=n[4]:(c=t(s,m),n[3]=s,n[4]=c);let u;n[5]===o?u=n[6]:(u=o(`comp:BAIResourceGroupSelect.SelectResourceGroup`),n[5]=o,n[6]=u);let d;return n[7]!==a||n[8]!==c||n[9]!==u?(d=(0,_.jsx)(l,{options:c,showSearch:!0,placeholder:u,...a}),n[7]=a,n[8]=c,n[9]=u,n[10]=d):d=n[10],d}})))()}var x,S,C,w,T,E,D,O,k,A,j,M;function N(){return(N=e((()=>{u(),b(),x=r(),S=[{name:`default`},{name:`gpu-cluster`},{name:`cpu-only`},{name:`high-memory`},{name:`storage-optimized`}],C=Array.from({length:15},(e,t)=>({name:`resource-group-${t+1}`})),w=e=>({edges:e.map(e=>({node:{id:e.name,...e}}))}),T={title:`Fragments/BAIResourceGroupSelect`,component:y,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIResourceGroupSelect** extends [BAISelect](/?path=/docs/components-input-baiselect--docs) to fetch and display resource groups at admin scope.

## Features
- Fetches resource groups from GraphQL query \`BAIResourceGroupSelectQuery\` (\`adminResourceGroups\`, manager 26.2.0+)
- Optional \`filter\` prop narrows the list server-side (\`isActive\`, \`isPublic\`)
- Ordered by name, capped at 100 groups
- Built-in search functionality enabled by default
- Internationalized placeholder using \`comp:BAIResourceGroupSelect.SelectResourceGroup\`
- Uses resource group \`name\` as both label and value
- \`useResourceGroupNames(filter)\` exposes the same list to a parent that needs it during render

## GraphQL Query
\`\`\`graphql
query BAIResourceGroupSelectQuery($filter: ResourceGroupFilter) {
  adminResourceGroups(
    filter: $filter
    orderBy: [{ field: NAME, direction: ASC }]
    limit: 100
  ) {
    edges {
      node {
        name
      }
    }
  }
}
\`\`\`

## Usage
\`\`\`tsx
<BAIResourceGroupSelect
  onChange={(value) => console.log(value)}
/>
\`\`\`

For all other props, refer to [BAISelect](/?path=/docs/components-input-baiselect--docs).
        `}}},argTypes:{placeholder:{control:{type:`text`},description:`Placeholder text when no value is selected`,table:{type:{summary:`string`},defaultValue:{summary:`i18n: comp:BAIResourceGroupSelect.SelectResourceGroup`}}},disabled:{control:{type:`boolean`},description:`Whether the select is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},allowClear:{control:{type:`boolean`},description:`Show clear button`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},E={name:`Basic`,parameters:{docs:{description:{story:`Basic usage showing 5 resource groups. Search functionality is enabled by default, and placeholder is internationalized.`}}},args:{},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w(S)})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},D={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no resource groups are configured.`}}},args:{},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w([])})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},O={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state where users cannot interact with it.`}}},args:{disabled:!0},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w(S)})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},k={name:`ClearButton`,parameters:{docs:{description:{story:`Select with allowClear enabled, allowing users to clear their selection.`}}},args:{allowClear:!0},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w(S)})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},A={name:`CustomPlaceholder`,parameters:{docs:{description:{story:`Demonstrates overriding the default internationalized placeholder.`}}},args:{placeholder:`Choose a resource group...`},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w(S)})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},j={name:`ManyOptions`,parameters:{docs:{description:{story:`Demonstrates the component with 15 resource groups, showing scrollable dropdown with search functionality.`}}},args:{allowClear:!0},render:e=>(0,x.jsx)(d,{mockResolvers:{Query:()=>({adminResourceGroups:w(C)})},children:(0,x.jsx)(y,{...e,style:{width:`300px`}})})},M=[`Default`,`Empty`,`Disabled`,`WithClearButton`,`WithCustomPlaceholder`,`ManyResourceGroups`],E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage showing 5 resource groups. Search functionality is enabled by default, and placeholder is internationalized.'
      }
    }
  },
  args: {},
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection(sampleResourceGroups)
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...E.parameters?.docs?.source},description:{story:`Basic usage with 5 sample resource groups.`,...E.parameters?.docs?.description}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component when no resource groups are configured.'
      }
    }
  },
  args: {},
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection([])
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...D.parameters?.docs?.source},description:{story:`Empty state when no resource groups are available.`,...D.parameters?.docs?.description}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: 'DisabledState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component in a disabled state where users cannot interact with it.'
      }
    }
  },
  args: {
    disabled: true
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection(sampleResourceGroups)
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...O.parameters?.docs?.source},description:{story:`Disabled state of the select.`,...O.parameters?.docs?.description}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  name: 'ClearButton',
  parameters: {
    docs: {
      description: {
        story: 'Select with allowClear enabled, allowing users to clear their selection.'
      }
    }
  },
  args: {
    allowClear: true
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection(sampleResourceGroups)
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...k.parameters?.docs?.source},description:{story:`Select with clear button enabled.`,...k.parameters?.docs?.description}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  name: 'CustomPlaceholder',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates overriding the default internationalized placeholder.'
      }
    }
  },
  args: {
    placeholder: 'Choose a resource group...'
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection(sampleResourceGroups)
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...A.parameters?.docs?.source},description:{story:`Select with custom placeholder text.`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  name: 'ManyOptions',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates the component with 15 resource groups, showing scrollable dropdown with search functionality.'
      }
    }
  },
  args: {
    allowClear: true
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminResourceGroups: asConnection(sampleManyResourceGroups)
    })
  }}>
      <BAIResourceGroupSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...j.parameters?.docs?.source},description:{story:`Select with many resource group options.`,...j.parameters?.docs?.description}}}})))()}N();export{E as Default,O as Disabled,D as Empty,j as ManyResourceGroups,k as WithClearButton,A as WithCustomPlaceholder,M as __namedExportsOrder,T as default};