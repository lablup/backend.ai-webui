import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{m as t,t as n}from"./hooks-BVYnr45M.js";import{n as r,t as i}from"./map-CLZMgxwS.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./useBAIi18n-BZf3DQOW.js";import{t as c}from"./compiler-runtime-DU4U6aph.js";import{t as l}from"./react-relay-BQkexfz5.js";import{n as u,t as d}from"./BAISelect-BZTYYJDU.js";import{n as f,t as p}from"./RelayResolver-BpHLHiEJ.js";var m;function h(){return(h=e((()=>{m=(function(){var e=[{defaultValue:null,kind:`LocalArgument`,name:`is_active`}],t=[{alias:null,args:[{kind:`Variable`,name:`is_active`,variableName:`is_active`}],concreteType:`Domain`,kind:`LinkedField`,name:`domains`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}];return{fragment:{argumentDefinitions:e,kind:`Fragment`,metadata:null,name:`BAIDomainSelectQuery`,selections:t,type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:e,kind:`Operation`,name:`BAIDomainSelectQuery`,selections:t},params:{cacheID:`57d026d6fa8a04c20ffa280feacb762f`,id:null,metadata:{},name:`BAIDomainSelectQuery`,operationKind:`query`,text:`query BAIDomainSelectQuery(
  $is_active: Boolean
) {
  domains(is_active: $is_active) {
    name
  }
}
`}}})(),m.hash=`dc51af30271ef1276b6aba8998bb5c1b`})))()}function g(e){return{label:e?.name,value:e?.name}}var _,v,y,b;function x(){return(x=e((()=>{h(),_=c(),n(),s(),u(),i(),v=l(),y=a(),b=e=>{"use memo";let n=(0,_.c)(18),i,a;n[0]===e?(i=n[1],a=n[2]):({activeOnly:a,...i}=e,n[0]=e,n[1]=i,n[2]=a);let s=a===void 0||a,{t:c}=o(),[l,u]=t(i),f;n[3]===s?f=n[4]:(f={is_active:s},n[3]=s,n[4]=f);let p;n[5]===Symbol.for(`react.memo_cache_sentinel`)?(p={fetchPolicy:`store-and-network`},n[5]=p):p=n[5];let{domains:h}=(0,v.useLazyLoadQuery)(m,f,p),b;n[6]===c?b=n[7]:(b=c(`comp:BAIDomainSelect.SelectDomain`),n[6]=c,n[7]=b);let x;n[8]===u?x=n[9]:(x=(e,t)=>{u(e,t)},n[8]=u,n[9]=x);let S;n[10]===h?S=n[11]:(S=r(h,g),n[10]=h,n[11]=S);let C;return n[12]!==i||n[13]!==b||n[14]!==x||n[15]!==S||n[16]!==l?(C=(0,y.jsx)(d,{placeholder:b,...i,value:l,onChange:x,options:S}),n[12]=i,n[13]=b,n[14]=x,n[15]=S,n[16]=l,n[17]=C):C=n[17],C}})))()}var S,C,w,T,E,D,O,k,A,j,M,N,P;function F(){return(F=e((()=>{f(),x(),S=a(),C=[{name:`default`},{name:`research`},{name:`production`}],w=[{name:`default`},{name:`research`},{name:`production`},{name:`archived-domain`},{name:`inactive-domain`}],T=Array.from({length:15},(e,t)=>({name:`domain-${t+1}`})),E={title:`Fragments/BAIDomainSelect`,component:b,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIDomainSelect** extends [Ant Design Select](https://ant.design/components/select) to fetch and display Backend.AI domains.

## BAI-Specific Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| \`activeOnly\` | \`boolean\` | \`true\` | Filter to show only active domains |

## Features
- Fetches domains from GraphQL query \`BAIDomainSelectQuery\`
- Automatically filters active/inactive domains based on \`activeOnly\` prop
- Built-in placeholder with i18n support
- Uses \`fetchPolicy: 'store-and-network'\` for data freshness

## GraphQL Query
\`\`\`graphql
query BAIDomainSelectQuery($is_active: Boolean) {
  domains(is_active: $is_active) {
    name
  }
}
\`\`\`

## Usage
\`\`\`tsx
<BAIDomainSelect
  activeOnly={true}
  placeholder="Select a domain"
  onChange={(value) => console.log(value)}
/>
\`\`\`

For all other props, refer to [Ant Design Select](https://ant.design/components/select).
        `}}},argTypes:{activeOnly:{control:{type:`boolean`},description:`Filter to show only active domains`,table:{type:{summary:`boolean`},defaultValue:{summary:`true`}}},placeholder:{control:{type:`text`},description:`Placeholder text when no value is selected`,table:{type:{summary:`string`}}},disabled:{control:{type:`boolean`},description:`Whether the select is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},allowClear:{control:{type:`boolean`},description:`Show clear button`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},D={name:`Basic`,parameters:{docs:{description:{story:`Basic usage with activeOnly=true (default), showing 3 active domains.`}}},args:{activeOnly:!0},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:C})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},O={name:`AllDomains`,parameters:{docs:{description:{story:`With activeOnly=false, displays all domains including inactive ones (5 total domains).`}}},args:{activeOnly:!1},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:w})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},k={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no domains are returned from the API.`}}},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:[]})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},A={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state where users cannot interact with it.`}}},args:{disabled:!0},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:C})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},j={name:`ClearButton`,parameters:{docs:{description:{story:`Select with allowClear enabled, allowing users to clear their selection.`}}},args:{allowClear:!0},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:C})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},M={name:`CustomPlaceholder`,parameters:{docs:{description:{story:`Demonstrates using a custom placeholder instead of the default.`}}},args:{placeholder:`Choose a domain...`},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:C})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},N={name:`ManyOptions`,parameters:{docs:{description:{story:`Demonstrates the component with a large number of domains, showing scrollable dropdown behavior.`}}},args:{showSearch:!0,allowClear:!0},render:e=>(0,S.jsx)(p,{mockResolvers:{Query:()=>({domains:T})},children:(0,S.jsx)(b,{...e,style:{width:`300px`}})})},P=[`Default`,`AllDomains`,`Empty`,`Disabled`,`WithClearButton`,`WithCustomPlaceholder`,`ManyDomains`],D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage with activeOnly=true (default), showing 3 active domains.'
      }
    }
  },
  args: {
    activeOnly: true
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      domains: sampleActiveDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...D.parameters?.docs?.source},description:{story:`Basic usage showing only active domains (default behavior).`,...D.parameters?.docs?.description}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: 'AllDomains',
  parameters: {
    docs: {
      description: {
        story: 'With activeOnly=false, displays all domains including inactive ones (5 total domains).'
      }
    }
  },
  args: {
    activeOnly: false
  },
  render: args => <RelayResolver mockResolvers={{
    Query: () => ({
      domains: sampleAllDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...O.parameters?.docs?.source},description:{story:`Shows all domains including inactive ones.`,...O.parameters?.docs?.description}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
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
      domains: []
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...k.parameters?.docs?.source},description:{story:`Empty state when no domains are available.`,...k.parameters?.docs?.description}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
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
      domains: sampleActiveDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...A.parameters?.docs?.source},description:{story:`Disabled state of the select.`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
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
      domains: sampleActiveDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...j.parameters?.docs?.source},description:{story:`Select with clear button enabled.`,...j.parameters?.docs?.description}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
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
      domains: sampleActiveDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...M.parameters?.docs?.source},description:{story:`Select with custom placeholder text.`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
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
      domains: sampleManyDomains
    })
  }}>
      <BAIDomainSelect {...args} style={{
      width: '300px'
    }} />
    </RelayResolver>
}`,...N.parameters?.docs?.source},description:{story:`Select with many domain options.`,...N.parameters?.docs?.description}}}})))()}F();export{O as AllDomains,D as Default,A as Disabled,k as Empty,N as ManyDomains,j as WithClearButton,M as WithCustomPlaceholder,P as __namedExportsOrder,E as default};