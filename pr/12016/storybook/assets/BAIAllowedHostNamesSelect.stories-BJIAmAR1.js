import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{n,t as r}from"./hooks-BVYnr45M.js";import{n as i,t as a}from"./map-CLZMgxwS.js";import{t as o}from"./jsx-runtime-MKhVqBIO.js";import{t as s}from"./compiler-runtime-DU4U6aph.js";import{n as c,t as l}from"./QueryClientProvider-BSeQxIx-.js";import{d as u,o as d,s as f,u as p}from"./iframe-DDR5B1j7.js";import{n as m,t as h}from"./BAISelect-BZTYYJDU.js";function g(e){return{value:e,label:e}}var _,v,y;function b(){return(b=e((()=>{_=s(),r(),m(),a(),v=o(),y=e=>{"use memo";let t=(0,_.c)(7),r;t[0]===e?r=t[1]:({...r}=e,t[0]=e,t[1]=r);let a=n(),o;t[2]===a?o=t[3]:(o=i(a,g),t[2]=a,t[3]=o);let s;return t[4]!==r||t[5]!==o?(s=(0,v.jsx)(h,{...r,options:o}),t[4]=r,t[5]=o,t[6]=s):s=t[6],s}})))()}var x,S,C,w,T,E,D,O,k,A,j,M,N,P,F,I;function L(){return(L=e((()=>{b(),f(),u(),c(),x=t(),S=o(),C=[`host1.example.com`,`host2.example.com`,`host3.example.com`,`gpu-cluster.example.com`,`storage-node1.example.com`],w=Array.from({length:20},(e,t)=>`host${t+1}.example.com`),T=(e=C)=>Promise.resolve({vfolder:{list_all_hosts:async()=>({allowed:e})}}),E=()=>({}),D=({children:e,allowed:t=C})=>{let n=(0,x.useMemo)(()=>T(t),[t]),[r]=(0,x.useState)(()=>new p({defaultOptions:{queries:{retry:!1,gcTime:0,staleTime:0}}}));return(0,S.jsx)(d,{locale:{lang:`en`},clientPromise:n,anonymousClientFactory:E,children:(0,S.jsx)(l,{client:r,children:(0,S.jsx)(x.Suspense,{fallback:(0,S.jsx)(`div`,{children:`Loading...`}),children:e})})})},O={title:`Select/BAIAllowedHostNamesSelect`,component:y,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{placeholder:{control:{type:`text`},description:`Placeholder text when no value is selected`,table:{type:{summary:`string`}}},disabled:{control:{type:`boolean`},description:`Whether the select is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},allowClear:{control:{type:`boolean`},description:`Show clear button`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},mode:{control:{type:`select`},options:[void 0,`multiple`,`tags`],description:`Set mode of Select`,table:{type:{summary:`'multiple' | 'tags'`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},k={name:`Basic`,parameters:{docs:{description:{story:`Basic usage showing a select with 5 allowed host names. The component automatically fetches and displays available hosts.`}}},args:{placeholder:`Select a host`},render:e=>(0,S.jsx)(D,{children:(0,S.jsx)(y,{...e,style:{width:300}})})},A={name:`ClearButton`,parameters:{docs:{description:{story:`Select with allowClear enabled, allowing users to clear their selection.`}}},args:{placeholder:`Select a host`,allowClear:!0},render:e=>(0,S.jsx)(D,{children:(0,S.jsx)(y,{...e,style:{width:300}})})},j={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state where users cannot interact with it.`}}},args:{placeholder:`Select a host`,disabled:!0},render:e=>(0,S.jsx)(D,{children:(0,S.jsx)(y,{...e,style:{width:300}})})},M={name:`MultipleMode`,parameters:{docs:{description:{story:`Allows users to select multiple hosts at once. Selected hosts appear as tags.`}}},args:{placeholder:`Select hosts`,mode:`multiple`,allowClear:!0},render:e=>(0,S.jsx)(D,{children:(0,S.jsx)(y,{...e,style:{width:400}})})},N={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no allowed host names are returned from the API.`}}},args:{placeholder:`No hosts available`},render:e=>(0,S.jsx)(D,{allowed:[],children:(0,S.jsx)(y,{...e,style:{width:300}})})},P={name:`ManyOptions`,parameters:{docs:{description:{story:`Demonstrates the component with a large number of host options, showing scrollable dropdown behavior.`}}},args:{placeholder:`Select from 20 hosts`,showSearch:!0,allowClear:!0},render:e=>(0,S.jsx)(D,{allowed:w,children:(0,S.jsx)(y,{...e,style:{width:300}})})},F={name:`SearchEnabled`,parameters:{docs:{description:{story:`Enables search functionality to filter hosts by name. Useful when there are many options.`}}},args:{placeholder:`Search and select a host`,showSearch:!0,allowClear:!0},render:e=>(0,S.jsx)(D,{children:(0,S.jsx)(y,{...e,style:{width:300}})})},I=[`Default`,`WithClearButton`,`Disabled`,`MultipleSelection`,`Empty`,`ManyHosts`,`WithSearch`],k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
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
}`,...k.parameters?.docs?.source},description:{story:`Basic usage of the component with default props.`,...k.parameters?.docs?.description}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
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
}`,...A.parameters?.docs?.source},description:{story:`Select with clear button enabled.`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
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
}`,...j.parameters?.docs?.source},description:{story:`Disabled state of the select.`,...j.parameters?.docs?.description}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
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
}`,...M.parameters?.docs?.source},description:{story:`Multiple selection mode.`,...M.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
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
}`,...N.parameters?.docs?.source},description:{story:`Empty state when no hosts are available.`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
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
}`,...P.parameters?.docs?.source},description:{story:`Select with many host options.`,...P.parameters?.docs?.description}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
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
}`,...F.parameters?.docs?.source},description:{story:`Select with search functionality.`,...F.parameters?.docs?.description}}}})))()}L();export{k as Default,j as Disabled,N as Empty,P as ManyHosts,M as MultipleSelection,A as WithClearButton,F as WithSearch,I as __namedExportsOrder,O as default};