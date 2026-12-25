import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{m as t,t as n}from"./hooks-BvNE2bSd.js";import{n as r,t as i}from"./map-CLZMgxwS.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-CR2mSYWP.js";import{t as c}from"./react-relay-CDKBZFrB.js";import{n as l,t as u}from"./BAISelect-CVM3jMpz.js";import{n as d,t as f}from"./RelayResolver-BK8h-MjU.js";var p;function m(){return(m=e((()=>{p=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`limit`}],t=[{alias:null,args:[{kind:`Literal`,name:`filter`,value:{state:{equals:`READY`}}},{kind:`Variable`,name:`limit`,variableName:`limit`},{kind:`Literal`,name:`orderBy`,value:[{name:`ASC`}]}],concreteType:`DomainPage`,kind:`LinkedField`,name:`adminDomains`,plural:!1,selections:[{alias:null,args:null,concreteType:`Domain`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDomainSelectQuery`,selections:t,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDomainSelectQuery`,selections:t},params:{cacheID:`be7fe1ce9734f8f018ea6276ae66234d`,id:null,metadata:{},name:`BAIDomainSelectQuery`,operationKind:`query`,text:`query BAIDomainSelectQuery(
  $limit: Int!
) {
  adminDomains(filter: {state: {equals: READY}}, orderBy: [{name: ASC}], limit: $limit) {
    items {
      id
      name
    }
  }
}
`}}})(),p.hash=`170c1323e001da5c0edb54677d46b8b8`})))()}var h,g,_,v;function y(){return(y=e((()=>{m(),n(),s(),l(),i(),h=c(),g=a(),_=100,v=({...e})=>{let{t:n}=o(),[i,a]=t(e),{adminDomains:s}=(0,h.useLazyLoadQuery)(p,{limit:_},{fetchPolicy:`store-and-network`});return(0,g.jsx)(u,{placeholder:n(`comp:BAIDomainSelect.SelectDomain`),...e,value:i,onChange:(e,t)=>{a(e,t)},options:r(s?.items,e=>({label:e.name,value:e.name}))})}})))()}var b,x,S,C,w,T,E,D,O,k,A;function j(){return(j=e((()=>{d(),y(),b=a(),x=[{name:`default`},{name:`research`},{name:`production`}],S=Array.from({length:15},(e,t)=>({name:`domain-${t+1}`})),C={title:`Fragments/BAIDomainSelect`,component:v,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIDomainSelect** extends [Ant Design Select](https://ant.design/components/select) to fetch and display Backend.AI domains.

## Features
- Fetches domains from GraphQL query \`BAIDomainSelectQuery\`
- Lists the ready domains ordered by name; the value is the domain name
- Built-in placeholder with i18n support
- Uses \`fetchPolicy: 'store-and-network'\` for data freshness

## GraphQL Query
\`\`\`graphql
query BAIDomainSelectQuery($limit: Int!) {
  adminDomains(filter: { state: { equals: READY } }, orderBy: [{ name: ASC }], limit: $limit) {
    items {
      id
      name
    }
  }
}
\`\`\`

## Usage
\`\`\`tsx
<BAIDomainSelect
  placeholder="Select a domain"
  onChange={(value) => console.log(value)}
/>
\`\`\`

For all other props, refer to [Ant Design Select](https://ant.design/components/select).
        `}}},argTypes:{placeholder:{control:{type:`text`},description:`Placeholder text when no value is selected`,table:{type:{summary:`string`}}},disabled:{control:{type:`boolean`},description:`Whether the select is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},allowClear:{control:{type:`boolean`},description:`Show clear button`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},w={name:`Basic`,parameters:{docs:{description:{story:`Basic usage, showing 3 domains.`}}},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:x}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},T={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no domains are returned from the API.`}}},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:[]}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},E={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state where users cannot interact with it.`}}},args:{disabled:!0},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:x}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},D={name:`ClearButton`,parameters:{docs:{description:{story:`Select with allowClear enabled, allowing users to clear their selection.`}}},args:{allowClear:!0},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:x}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},O={name:`CustomPlaceholder`,parameters:{docs:{description:{story:`Demonstrates using a custom placeholder instead of the default.`}}},args:{placeholder:`Choose a domain...`},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:x}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},k={name:`ManyOptions`,parameters:{docs:{description:{story:`Demonstrates the component with a large number of domains, showing scrollable dropdown behavior.`}}},args:{showSearch:!0,allowClear:!0},render:e=>(0,b.jsx)(f,{mockResolvers:{Query:()=>({adminDomains:{items:S}})},children:(0,b.jsx)(v,{...e,style:{width:`300px`}})})},A=[`Default`,`Empty`,`Disabled`,`WithClearButton`,`WithCustomPlaceholder`,`ManyDomains`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage, showing 3 domains.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminDomains: {
        items: sampleActiveDomains
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...w.parameters?.docs?.source},description:{story:`Basic usage listing the ready domains.`,...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component when no domains are returned from the API.'
      }
    }
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminDomains: {
        items: []
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...T.parameters?.docs?.source},description:{story:`Empty state when no domains are available.`,...T.parameters?.docs?.description}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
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
      adminDomains: {
        items: sampleActiveDomains
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...E.parameters?.docs?.source},description:{story:`Disabled state of the select.`,...E.parameters?.docs?.description}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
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
      adminDomains: {
        items: sampleActiveDomains
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...D.parameters?.docs?.source},description:{story:`Select with clear button enabled.`,...D.parameters?.docs?.description}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: 'CustomPlaceholder',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates using a custom placeholder instead of the default.'
      }
    }
  },
  args: {
    placeholder: 'Choose a domain...'
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminDomains: {
        items: sampleActiveDomains
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...O.parameters?.docs?.source},description:{story:`Select with custom placeholder text.`,...O.parameters?.docs?.description}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  name: 'ManyOptions',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates the component with a large number of domains, showing scrollable dropdown behavior.'
      }
    }
  },
  args: {
    showSearch: true,
    allowClear: true
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      adminDomains: {
        items: sampleManyDomains
      }
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...k.parameters?.docs?.source},description:{story:`Select with many domain options.`,...k.parameters?.docs?.description}}}})))()}j();export{w as Default,E as Disabled,T as Empty,k as ManyDomains,D as WithClearButton,O as WithCustomPlaceholder,A as __namedExportsOrder,C as default};