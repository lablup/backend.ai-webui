import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{m as n,o as r,t as i}from"./hooks-0z80WPLH.js";import{n as a,t as o}from"./find-BDy-bsvW.js";import{n as s,t as c}from"./map-BiKmjJiP.js";import{n as l,t as u}from"./some-DkjZXzzg.js";import{t as d}from"./jsx-runtime-MKhVqBIO.js";import{n as f,t as p}from"./QueryClientProvider-BSeQxIx-.js";import{d as m,o as h,s as g,u as _}from"./iframe-DrORJvx_.js";import{n as v,t as y}from"./BAISelect-CpBBXY_R.js";import{n as b,t as x}from"./BAITextHighlighter-CQYJjOO6.js";var S,C,w;function T(){return(T=e((()=>{i(),v(),b(),u(),a(),c(),S=t(),C=d(),w=({projectName:e,projectId:t,autoSelectDefault:i,filter:a,includeSFTPResourceGroups:c,showSearch:u,loading:d,...f})=>{"use memo";let[p,m]=n({value:typeof u==`object`?u?.searchValue:void 0,onChange:typeof u==`object`?u?.onSearch:void 0}),[h,g]=n(f),[_,v]=(0,S.useTransition)(),[b,w]=(0,S.useState)(),T=(e,...t)=>{w(e),v(()=>{g(e,...t)})},{resourceGroups:E}=r(e,{projectId:t,filter:a,includeSFTPResourceGroups:c}),D=(0,S.useEffectEvent)(()=>T(void 0));(0,S.useEffect)(()=>{h&&E.length>0&&!l(E,e=>e.name===h)&&D()},[E,h]);let O=o(E,e=>e.name==="default")||E[0],k=O?{label:O.name,value:O.name}:void 0;return(0,S.useEffect)(()=>{i&&k&&!h&&T(k.value,k)},[i,k?.value]),(0,C.jsx)(y,{defaultActiveFirstOption:!0,showSearch:u?{searchValue:p,onSearch:m}:void 0,defaultValue:i?k:void 0,loading:d||_,disabled:_,options:s(E,e=>({value:e.name,label:e.name})),optionRender:e=>(0,C.jsx)(x,{keyword:p,children:e.data.value?.toString()}),...f,value:_?b:h,onChange:T})}})))()}var E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H;function U(){return(U=e((()=>{T(),g(),m(),f(),E=t(),D=d(),O=[{name:`default`},{name:`gpu-cluster`},{name:`cpu-only`},{name:`high-memory`}],k=Array.from({length:15},(e,t)=>({name:`resource-group-${t+1}`})),A={allowed:[`host1`,`host2`],default:`host1`,volume_info:{vol1:{backend:`xfs`,capabilities:[`quota`,`fast-lookup`],usage:{percentage:45.2},sftp_scaling_groups:[`sftp-only`]}}},j=(e=O,t=A)=>Promise.resolve({newSignedRequest:(e,t,n)=>({url:t}),_wrapWithPromise:n=>n.url.includes(`/scaling-groups`)?Promise.resolve({scaling_groups:e}):n.url.includes(`/folders/_/hosts`)?Promise.resolve(t):Promise.resolve({})}),M=()=>({}),N=({children:e,scalingGroups:t=O,volumeInfo:n=A})=>{let r=(0,E.useMemo)(()=>j(t,n),[t,n]),[i]=(0,E.useState)(()=>new _({defaultOptions:{queries:{retry:!1,gcTime:0,staleTime:0}}}));return(0,D.jsx)(h,{locale:{lang:`en`},clientPromise:r,anonymousClientFactory:M,children:(0,D.jsx)(p,{client:i,children:(0,D.jsx)(E.Suspense,{fallback:(0,D.jsx)(`div`,{children:`Loading...`}),children:e})})})},P={title:`Select/BAIProjectResourceGroupSelect`,component:w,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:'\n**BAIProjectResourceGroupSelect** extends [BAISelect](/?path=/docs/components-input-baiselect--docs) to fetch and display resource groups for a project.\n\n## BAI-Specific Props\n\n| Name | Type | Default | Description |\n|------|------|---------|-------------|\n| `projectName` | `string` | **required** | Project name to fetch resource groups for |\n| `projectId` | `string or null` | - | Project id; sent instead of the name when given |\n| `autoSelectDefault` | `boolean` | `false` | Auto-select \'default\' or first resource group |\n| `filter` | `(name: string) => boolean` | - | Custom filter function for resource groups |\n\n## Features\n- Fetches scaling groups from `/scaling-groups?group={projectName}` (`?project_id={projectId}` when `projectId` is given)\n- Fetches volume info from `/folders/_/hosts`\n- Automatically filters out SFTP-only resource groups\n- Auto-selection with `autoSelectDefault` prop\n- Built-in search with text highlighting\n- TanStack Query integration with 5-minute cache\n\n## Usage\n```tsx\n<BAIProjectResourceGroupSelect\n  projectName="my-project"\n  autoSelectDefault\n  placeholder="Select resource group"\n  onChange={(value) => console.log(value)}\n/>\n```\n\nFor all other props, refer to [BAISelect](/?path=/docs/components-input-baiselect--docs).\n        '}}},argTypes:{projectName:{control:{type:`text`},description:`Project name to fetch resource groups for`,table:{type:{summary:`string`}}},autoSelectDefault:{control:{type:`boolean`},description:`Auto-select 'default' resource group or first available option`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},filter:{control:!1,description:`Custom filter function to filter resource groups by name`,table:{type:{summary:`(name: string) => boolean`}}},placeholder:{control:{type:`text`},description:`Placeholder text`,table:{type:{summary:`string`}}},showSearch:{control:{type:`boolean`},description:`Enable search functionality`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},F={name:`Basic`,parameters:{docs:{description:{story:`Basic usage with 4 sample resource groups (default, gpu-cluster, cpu-only, high-memory). SFTP resource groups are automatically filtered out.`}}},args:{projectName:`test-project`,placeholder:`Select resource group`},render:e=>(0,D.jsx)(N,{children:(0,D.jsx)(w,{...e,style:{width:300}})})},I={name:`AutoSelect`,parameters:{docs:{description:{story:`Automatically selects 'default' resource group when component mounts. If 'default' doesn't exist, selects the first available option.`}}},args:{projectName:`test-project`,autoSelectDefault:!0,placeholder:`Select resource group`},render:e=>(0,D.jsx)(N,{children:(0,D.jsx)(w,{...e,style:{width:300}})})},L={name:`SearchEnabled`,parameters:{docs:{description:{story:`Enables search functionality to filter resource groups by name. Matching text is highlighted in options.`}}},args:{projectName:`test-project`,placeholder:`Search resource groups`,showSearch:!0},render:e=>(0,D.jsx)(N,{children:(0,D.jsx)(w,{...e,style:{width:300}})})},R={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no resource groups are returned from the API.`}}},args:{projectName:`test-project`,placeholder:`No resource groups available`},render:e=>(0,D.jsx)(N,{scalingGroups:[],children:(0,D.jsx)(w,{...e,style:{width:300}})})},z={name:`AutoSelectFirstOption`,parameters:{docs:{description:{story:`When autoSelectDefault is enabled but 'default' resource group doesn't exist, automatically selects the first available option.`}}},args:{projectName:`test-project`,autoSelectDefault:!0,placeholder:`Select resource group`},render:e=>(0,D.jsx)(N,{scalingGroups:[{name:`gpu-cluster`},{name:`cpu-only`}],children:(0,D.jsx)(w,{...e,style:{width:300}})})},B={name:`CustomFilter`,parameters:{docs:{description:{story:`Uses custom filter function to show only resource groups containing "gpu" in their name.`}}},args:{projectName:`test-project`,placeholder:`Select GPU resource group`,filter:e=>e.includes(`gpu`)},render:e=>(0,D.jsx)(N,{children:(0,D.jsx)(w,{...e,style:{width:300}})})},V={name:`ManyResourceGroups`,parameters:{docs:{description:{story:`Demonstrates the component with 15 resource groups, showing scrollable dropdown behavior.`}}},args:{projectName:`test-project`,placeholder:`Select from 15 resource groups`,showSearch:!0},render:e=>(0,D.jsx)(N,{scalingGroups:k,children:(0,D.jsx)(w,{...e,style:{width:300}})})},H=[`Default`,`AutoSelectDefault`,`WithSearch`,`Empty`,`AutoSelectWithoutDefault`,`WithCustomFilter`,`ManyOptions`],F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage with 4 sample resource groups (default, gpu-cluster, cpu-only, high-memory). SFTP resource groups are automatically filtered out.'
      }
    }
  },
  args: {
    projectName: 'test-project',
    placeholder: 'Select resource group'
  },
  render: args => <StoryProvider>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...F.parameters?.docs?.source},description:{story:`Basic usage showing 4 resource groups with auto-selection disabled.`,...F.parameters?.docs?.description}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'AutoSelect',
  parameters: {
    docs: {
      description: {
        story: "Automatically selects 'default' resource group when component mounts. If 'default' doesn't exist, selects the first available option."
      }
    }
  },
  args: {
    projectName: 'test-project',
    autoSelectDefault: true,
    placeholder: 'Select resource group'
  },
  render: args => <StoryProvider>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...I.parameters?.docs?.source},description:{story:`Auto-selects 'default' resource group on mount.`,...I.parameters?.docs?.description}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: 'SearchEnabled',
  parameters: {
    docs: {
      description: {
        story: 'Enables search functionality to filter resource groups by name. Matching text is highlighted in options.'
      }
    }
  },
  args: {
    projectName: 'test-project',
    placeholder: 'Search resource groups',
    showSearch: true
  },
  render: args => <StoryProvider>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...L.parameters?.docs?.source},description:{story:`Shows search functionality with text highlighting.`,...L.parameters?.docs?.description}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'EmptyState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component when no resource groups are returned from the API.'
      }
    }
  },
  args: {
    projectName: 'test-project',
    placeholder: 'No resource groups available'
  },
  render: args => <StoryProvider scalingGroups={[]}>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...R.parameters?.docs?.source},description:{story:`Empty state when no resource groups are available.`,...R.parameters?.docs?.description}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: 'AutoSelectFirstOption',
  parameters: {
    docs: {
      description: {
        story: "When autoSelectDefault is enabled but 'default' resource group doesn't exist, automatically selects the first available option."
      }
    }
  },
  args: {
    projectName: 'test-project',
    autoSelectDefault: true,
    placeholder: 'Select resource group'
  },
  render: args => <StoryProvider scalingGroups={[{
    name: 'gpu-cluster'
  }, {
    name: 'cpu-only'
  }]}>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...z.parameters?.docs?.source},description:{story:`Auto-select when 'default' doesn't exist - selects first option.`,...z.parameters?.docs?.description}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: 'CustomFilter',
  parameters: {
    docs: {
      description: {
        story: 'Uses custom filter function to show only resource groups containing "gpu" in their name.'
      }
    }
  },
  args: {
    projectName: 'test-project',
    placeholder: 'Select GPU resource group',
    filter: (name: string) => name.includes('gpu')
  },
  render: args => <StoryProvider>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...B.parameters?.docs?.source},description:{story:`Using custom filter function to show only GPU resource groups.`,...B.parameters?.docs?.description}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: 'ManyResourceGroups',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates the component with 15 resource groups, showing scrollable dropdown behavior.'
      }
    }
  },
  args: {
    projectName: 'test-project',
    placeholder: 'Select from 15 resource groups',
    showSearch: true
  },
  render: args => <StoryProvider scalingGroups={sampleManyGroups}>
      <BAIProjectResourceGroupSelect {...args} style={{
      width: 300
    }} />
    </StoryProvider>
}`,...V.parameters?.docs?.source},description:{story:`Many resource groups with scrollable dropdown.`,...V.parameters?.docs?.description}}}})))()}U();export{I as AutoSelectDefault,z as AutoSelectWithoutDefault,F as Default,R as Empty,V as ManyOptions,B as WithCustomFilter,L as WithSearch,H as __namedExportsOrder,P as default};