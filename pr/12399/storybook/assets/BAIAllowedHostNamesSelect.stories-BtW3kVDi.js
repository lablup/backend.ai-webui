import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./hooks-H8_M92Yq.js";import{n as i,t as a}from"./map-BiKmjJiP.js";import{t as o}from"./compiler-runtime-DU4U6aph.js";import{t as s}from"./jsx-runtime-MKhVqBIO.js";import{n as c,t as l}from"./QueryClientProvider-BSeQxIx-.js";import{d as u,o as d,s as f,u as p}from"./iframe-zSmF0wMS.js";import{n as m,t as h}from"./BAISelect-CFcpOwCj.js";function g(e){return{value:e,label:e}}var _,v,y;function b(){return(b=e((()=>{_=o(),r(),m(),a(),v=s(),y=e=>{let t=(0,_.c)(7),r;t[0]===e?r=t[1]:({...r}=e,t[0]=e,t[1]=r);let a=n(),o;t[2]===a?o=t[3]:(o=i(a,g),t[2]=a,t[3]=o);let s;return t[4]!==r||t[5]!==o?(s=(0,v.jsx)(h,{...r,options:o}),t[4]=r,t[5]=o,t[6]=s):s=t[6],s}})))()}function x(){return new p({defaultOptions:{queries:{retry:!1,gcTime:0,staleTime:0}}})}var S,C,w,T,E,D,O,k,A,j,M,N,P,F,I,L,R;function z(){return(z=e((()=>{S=o(),b(),f(),u(),c(),C=t(),w=s(),T=[`host1.example.com`,`host2.example.com`,`host3.example.com`,`gpu-cluster.example.com`,`storage-node1.example.com`],E=Array.from({length:20},(e,t)=>`host${t+1}.example.com`),D=(e=T)=>Promise.resolve({vfolder:{list_all_hosts:async()=>({allowed:e})}}),O=()=>({}),k=e=>{let t=(0,S.c)(12),{children:n,allowed:r}=e,i=r===void 0?T:r,a;t[0]===i?a=t[1]:(a=D(i),t[0]=i,t[1]=a);let o=a,[s]=(0,C.useState)(x),c;t[2]===Symbol.for(`react.memo_cache_sentinel`)?(c={lang:`en`},t[2]=c):c=t[2];let u;t[3]===Symbol.for(`react.memo_cache_sentinel`)?(u=(0,w.jsx)(`div`,{children:`Loading...`}),t[3]=u):u=t[3];let f;t[4]===n?f=t[5]:(f=(0,w.jsx)(C.Suspense,{fallback:u,children:n}),t[4]=n,t[5]=f);let p;t[6]!==s||t[7]!==f?(p=(0,w.jsx)(l,{client:s,children:f}),t[6]=s,t[7]=f,t[8]=p):p=t[8];let m;return t[9]!==o||t[10]!==p?(m=(0,w.jsx)(d,{locale:c,clientPromise:o,anonymousClientFactory:O,children:p}),t[9]=o,t[10]=p,t[11]=m):m=t[11],m},A={title:`Select/BAIAllowedHostNamesSelect`,component:y,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAIAllowedHostNamesSelect** is a specialized Select component that fetches and displays allowed host names from the Backend.AI vfolder API.

## Features
- Automatic data fetching using \`useAllowedHostNames\` hook
- TanStack Query integration with Suspense
- Extends Ant Design Select with full feature support
- Customizable placeholder and selection behavior

## Usage
\`\`\`tsx
<BAIAllowedHostNamesSelect
  placeholder="Select a host"
  onChange={(value) => console.log(value)}
/>
\`\`\`

## Props
This component extends all Ant Design SelectProps. Common props include:

| Name | Type | Default | Description |
|------|------|---------|-------------|
| placeholder | \`string\` | - | Placeholder text when no value is selected |
| onChange | \`(value: string) => void\` | - | Callback when selection changes |
| disabled | \`boolean\` | \`false\` | Whether the select is disabled |
| allowClear | \`boolean\` | \`false\` | Show clear button |
| mode | \`'multiple' \\| 'tags'\` | - | Set mode of Select |
        `}}},argTypes:{placeholder:{control:{type:`text`},description:`Placeholder text when no value is selected`,table:{type:{summary:`string`}}},disabled:{control:{type:`boolean`},description:`Whether the select is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},allowClear:{control:{type:`boolean`},description:`Show clear button`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},mode:{control:{type:`select`},options:[void 0,`multiple`,`tags`],description:`Set mode of Select`,table:{type:{summary:`'multiple' | 'tags'`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},j={name:`Basic`,parameters:{docs:{description:{story:`Basic usage showing a select with 5 allowed host names. The component automatically fetches and displays available hosts.`}}},args:{placeholder:`Select a host`},render:e=>(0,w.jsx)(k,{children:(0,w.jsx)(y,{...e,style:{width:300}})})},M={name:`ClearButton`,parameters:{docs:{description:{story:`Select with allowClear enabled, allowing users to clear their selection.`}}},args:{placeholder:`Select a host`,allowClear:!0},render:e=>(0,w.jsx)(k,{children:(0,w.jsx)(y,{...e,style:{width:300}})})},N={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state where users cannot interact with it.`}}},args:{placeholder:`Select a host`,disabled:!0},render:e=>(0,w.jsx)(k,{children:(0,w.jsx)(y,{...e,style:{width:300}})})},P={name:`MultipleMode`,parameters:{docs:{description:{story:`Allows users to select multiple hosts at once. Selected hosts appear as tags.`}}},args:{placeholder:`Select hosts`,mode:`multiple`,allowClear:!0},render:e=>(0,w.jsx)(k,{children:(0,w.jsx)(y,{...e,style:{width:400}})})},F={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no allowed host names are returned from the API.`}}},args:{placeholder:`No hosts available`},render:e=>(0,w.jsx)(k,{allowed:[],children:(0,w.jsx)(y,{...e,style:{width:300}})})},I={name:`ManyOptions`,parameters:{docs:{description:{story:`Demonstrates the component with a large number of host options, showing scrollable dropdown behavior.`}}},args:{placeholder:`Select from 20 hosts`,showSearch:!0,allowClear:!0},render:e=>(0,w.jsx)(k,{allowed:E,children:(0,w.jsx)(y,{...e,style:{width:300}})})},L={name:`SearchEnabled`,parameters:{docs:{description:{story:`Enables search functionality to filter hosts by name. Useful when there are many options.`}}},args:{placeholder:`Search and select a host`,showSearch:!0,allowClear:!0},render:e=>(0,w.jsx)(k,{children:(0,w.jsx)(y,{...e,style:{width:300}})})},R=[`Default`,`WithClearButton`,`Disabled`,`MultipleSelection`,`Empty`,`ManyHosts`,`WithSearch`],j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage showing a select with 5 allowed host names. The component automatically fetches and displays available hosts.'
      }
    }
  },
  args: {
    placeholder: 'Select a host'
  },
  render: args => <StoryProvider>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...j.parameters?.docs?.source},description:{story:`Basic usage of the component with default props.`,...j.parameters?.docs?.description}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: 'ClearButton',
  parameters: {
    docs: {
      description: {
        story: 'Select with allowClear enabled, allowing users to clear their selection.'
      }
    }
  },
  args: {
    placeholder: 'Select a host',
    allowClear: true
  },
  render: args => <StoryProvider>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...M.parameters?.docs?.source},description:{story:`Select with clear button enabled.`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  name: 'DisabledState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component in a disabled state where users cannot interact with it.'
      }
    }
  },
  args: {
    placeholder: 'Select a host',
    disabled: true
  },
  render: args => <StoryProvider>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...N.parameters?.docs?.source},description:{story:`Disabled state of the select.`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: 'MultipleMode',
  parameters: {
    docs: {
      description: {
        story: 'Allows users to select multiple hosts at once. Selected hosts appear as tags.'
      }
    }
  },
  args: {
    placeholder: 'Select hosts',
    mode: 'multiple' as const,
    allowClear: true
  },
  render: args => <StoryProvider>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 400
    }} />
    </StoryProvider>
}`,...P.parameters?.docs?.source},description:{story:`Multiple selection mode.`,...P.parameters?.docs?.description}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component when no allowed host names are returned from the API.'
      }
    }
  },
  args: {
    placeholder: 'No hosts available'
  },
  render: args => <StoryProvider allowed={[]}>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...F.parameters?.docs?.source},description:{story:`Empty state when no hosts are available.`,...F.parameters?.docs?.description}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'ManyOptions',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates the component with a large number of host options, showing scrollable dropdown behavior.'
      }
    }
  },
  args: {
    placeholder: 'Select from 20 hosts',
    showSearch: true,
    allowClear: true
  },
  render: args => <StoryProvider allowed={sampleManyHosts}>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...I.parameters?.docs?.source},description:{story:`Select with many host options.`,...I.parameters?.docs?.description}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: 'SearchEnabled',
  parameters: {
    docs: {
      description: {
        story: 'Enables search functionality to filter hosts by name. Useful when there are many options.'
      }
    }
  },
  args: {
    placeholder: 'Search and select a host',
    showSearch: true,
    allowClear: true
  },
  render: args => <StoryProvider>
      <BAIAllowedHostNamesSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...L.parameters?.docs?.source},description:{story:`Select with search functionality.`,...L.parameters?.docs?.description}}}})))()}z();export{j as Default,N as Disabled,F as Empty,I as ManyHosts,P as MultipleSelection,M as WithClearButton,L as WithSearch,R as __namedExportsOrder,A as default};