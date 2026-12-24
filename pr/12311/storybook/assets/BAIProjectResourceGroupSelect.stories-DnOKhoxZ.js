import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{m as n,o as r,t as i}from"./hooks-H8_M92Yq.js";import{n as a,t as o}from"./find-BDy-bsvW.js";import{n as s,t as c}from"./map-BiKmjJiP.js";import{n as l,t as u}from"./some-DkjZXzzg.js";import{t as d}from"./compiler-runtime-DU4U6aph.js";import{t as f}from"./jsx-runtime-MKhVqBIO.js";import{n as p,t as m}from"./QueryClientProvider-BSeQxIx-.js";import{d as h,o as g,s as _,u as v}from"./iframe-Dkf-roNr.js";import{n as y,t as b}from"./BAISelect-D7klranS.js";import{n as x,t as ee}from"./BAITextHighlighter-CAF9IXTd.js";function te(e){return e.name==="default"}function ne(e){return{value:e.name,label:e.name}}var S,C,w,T;function E(){return(E=e((()=>{S=d(),i(),y(),x(),u(),a(),c(),C=t(),w=f(),T=e=>{let t=(0,S.c)(59),i,a,c,u,d,f,p,m;t[0]===e?(i=t[1],a=t[2],c=t[3],u=t[4],d=t[5],f=t[6],p=t[7],m=t[8]):({projectName:f,projectId:d,autoSelectDefault:i,filter:a,includeSFTPResourceGroups:c,showSearch:m,loading:u,...p}=e,t[0]=e,t[1]=i,t[2]=a,t[3]=c,t[4]=u,t[5]=d,t[6]=f,t[7]=p,t[8]=m);let h=typeof m==`object`?m?.searchValue:void 0,g=typeof m==`object`?m?.onSearch:void 0,_;t[9]!==h||t[10]!==g?(_={value:h,onChange:g},t[9]=h,t[10]=g,t[11]=_):_=t[11];let[v,y]=n(_),[x,T]=n(p),[E,D]=(0,C.useTransition)(),[O,k]=(0,C.useState)(),A;t[12]===T?A=t[13]:(A=(e,...t)=>{let n=t;k(e),D(()=>{T(e,...n)})},t[12]=T,t[13]=A);let j=A,M;t[14]!==a||t[15]!==c||t[16]!==d?(M={projectId:d,filter:a,includeSFTPResourceGroups:c},t[14]=a,t[15]=c,t[16]=d,t[17]=M):M=t[17];let{resourceGroups:N}=r(f,M),P;t[18]===j?P=t[19]:(P=()=>j(void 0),t[18]=j,t[19]=P);let F=(0,C.useEffectEvent)(P),I;t[20]!==x||t[21]!==F||t[22]!==N?(I=()=>{x&&N.length>0&&!l(N,e=>e.name===x)&&F()},t[20]=x,t[21]=F,t[22]=N,t[23]=I):I=t[23];let L;t[24]!==x||t[25]!==N?(L=[N,x],t[24]=x,t[25]=N,t[26]=L):L=t[26],(0,C.useEffect)(I,L);let R;t[27]===N?R=t[28]:(R=o(N,te)||N[0],t[27]=N,t[28]=R);let z=R,B;t[29]===z?B=t[30]:(B=z?{label:z.name,value:z.name}:void 0,t[29]=z,t[30]=B);let V=B,H;t[31]!==i||t[32]!==V||t[33]!==x||t[34]!==j?(H=()=>{i&&V&&!x&&j(V.value,V)},t[31]=i,t[32]=V,t[33]=x,t[34]=j,t[35]=H):H=t[35];let U=(0,C.useEffectEvent)(H),W;t[36]===U?W=t[37]:(W=()=>{U()},t[36]=U,t[37]=W);let G=V?.value,K;t[38]!==i||t[39]!==G?(K=[i,G],t[38]=i,t[39]=G,t[40]=K):K=t[40],(0,C.useEffect)(W,K);let q;t[41]!==v||t[42]!==y||t[43]!==m?(q=m?{searchValue:v,onSearch:y}:void 0,t[41]=v,t[42]=y,t[43]=m,t[44]=q):q=t[44];let J=i?V:void 0,Y=u||E,X;t[45]===N?X=t[46]:(X=s(N,ne),t[45]=N,t[46]=X);let Z;t[47]===v?Z=t[48]:(Z=e=>(0,w.jsx)(ee,{keyword:v,children:e.data.value?.toString()}),t[47]=v,t[48]=Z);let Q=E?O:x,$;return t[49]!==E||t[50]!==p||t[51]!==j||t[52]!==q||t[53]!==J||t[54]!==Y||t[55]!==X||t[56]!==Z||t[57]!==Q?($=(0,w.jsx)(b,{defaultActiveFirstOption:!0,showSearch:q,defaultValue:J,loading:Y,disabled:E,options:X,optionRender:Z,...p,value:Q,onChange:j}),t[49]=E,t[50]=p,t[51]=j,t[52]=q,t[53]=J,t[54]=Y,t[55]=X,t[56]=Z,t[57]=Q,t[58]=$):$=t[58],$}})))()}function D(){return new v({defaultOptions:{queries:{retry:!1,gcTime:0,staleTime:0}}})}var O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{O=d(),E(),_(),h(),p(),k=t(),A=f(),j=[{name:`default`},{name:`gpu-cluster`},{name:`cpu-only`},{name:`high-memory`}],M=Array.from({length:15},(e,t)=>({name:`resource-group-${t+1}`})),N={allowed:[`host1`,`host2`],default:`host1`,volume_info:{vol1:{backend:`xfs`,capabilities:[`quota`,`fast-lookup`],usage:{percentage:45.2},sftp_scaling_groups:[`sftp-only`]}}},P=(e=j,t=N)=>Promise.resolve({newSignedRequest:(e,t,n)=>({url:t}),_wrapWithPromise:n=>n.url.includes(`/scaling-groups`)?Promise.resolve({scaling_groups:e}):n.url.includes(`/folders/_/hosts`)?Promise.resolve(t):Promise.resolve({})}),F=()=>({}),I=e=>{let t=(0,O.c)(13),{children:n,scalingGroups:r,volumeInfo:i}=e,a=r===void 0?j:r,o=i===void 0?N:i,s;t[0]!==a||t[1]!==o?(s=P(a,o),t[0]=a,t[1]=o,t[2]=s):s=t[2];let c=s,[l]=(0,k.useState)(D),u;t[3]===Symbol.for(`react.memo_cache_sentinel`)?(u={lang:`en`},t[3]=u):u=t[3];let d;t[4]===Symbol.for(`react.memo_cache_sentinel`)?(d=(0,A.jsx)(`div`,{children:`Loading...`}),t[4]=d):d=t[4];let f;t[5]===n?f=t[6]:(f=(0,A.jsx)(k.Suspense,{fallback:d,children:n}),t[5]=n,t[6]=f);let p;t[7]!==l||t[8]!==f?(p=(0,A.jsx)(m,{client:l,children:f}),t[7]=l,t[8]=f,t[9]=p):p=t[9];let h;return t[10]!==c||t[11]!==p?(h=(0,A.jsx)(g,{locale:u,clientPromise:c,anonymousClientFactory:F,children:p}),t[10]=c,t[11]=p,t[12]=h):h=t[12],h},L={title:`Select/BAIProjectResourceGroupSelect`,component:T,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:'\n**BAIProjectResourceGroupSelect** extends [BAISelect](/?path=/docs/components-input-baiselect--docs) to fetch and display resource groups for a project.\n\n## BAI-Specific Props\n\n| Name | Type | Default | Description |\n|------|------|---------|-------------|\n| `projectName` | `string` | **required** | Project name to fetch resource groups for |\n| `projectId` | `string or null` | - | Project id; sent instead of the name when given |\n| `autoSelectDefault` | `boolean` | `false` | Auto-select \'default\' or first resource group |\n| `filter` | `(name: string) => boolean` | - | Custom filter function for resource groups |\n\n## Features\n- Fetches scaling groups from `/scaling-groups?group={projectName}` (`?project_id={projectId}` when `projectId` is given)\n- Fetches volume info from `/folders/_/hosts`\n- Automatically filters out SFTP-only resource groups\n- Auto-selection with `autoSelectDefault` prop\n- Built-in search with text highlighting\n- TanStack Query integration with 5-minute cache\n\n## Usage\n```tsx\n<BAIProjectResourceGroupSelect\n  projectName="my-project"\n  autoSelectDefault\n  placeholder="Select resource group"\n  onChange={(value) => console.log(value)}\n/>\n```\n\nFor all other props, refer to [BAISelect](/?path=/docs/components-input-baiselect--docs).\n        '}}},argTypes:{projectName:{control:{type:`text`},description:`Project name to fetch resource groups for`,table:{type:{summary:`string`}}},autoSelectDefault:{control:{type:`boolean`},description:`Auto-select 'default' resource group or first available option`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},filter:{control:!1,description:`Custom filter function to filter resource groups by name`,table:{type:{summary:`(name: string) => boolean`}}},placeholder:{control:{type:`text`},description:`Placeholder text`,table:{type:{summary:`string`}}},showSearch:{control:{type:`boolean`},description:`Enable search functionality`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},onChange:{action:`changed`,description:`Callback when selection changes`}}},R={name:`Basic`,parameters:{docs:{description:{story:`Basic usage with 4 sample resource groups (default, gpu-cluster, cpu-only, high-memory). SFTP resource groups are automatically filtered out.`}}},args:{projectName:`test-project`,placeholder:`Select resource group`},render:e=>(0,A.jsx)(I,{children:(0,A.jsx)(T,{...e,style:{width:300}})})},z={name:`AutoSelect`,parameters:{docs:{description:{story:`Automatically selects 'default' resource group when component mounts. If 'default' doesn't exist, selects the first available option.`}}},args:{projectName:`test-project`,autoSelectDefault:!0,placeholder:`Select resource group`},render:e=>(0,A.jsx)(I,{children:(0,A.jsx)(T,{...e,style:{width:300}})})},B={name:`SearchEnabled`,parameters:{docs:{description:{story:`Enables search functionality to filter resource groups by name. Matching text is highlighted in options.`}}},args:{projectName:`test-project`,placeholder:`Search resource groups`,showSearch:!0},render:e=>(0,A.jsx)(I,{children:(0,A.jsx)(T,{...e,style:{width:300}})})},V={name:`EmptyState`,parameters:{docs:{description:{story:`Shows the component when no resource groups are returned from the API.`}}},args:{projectName:`test-project`,placeholder:`No resource groups available`},render:e=>(0,A.jsx)(I,{scalingGroups:[],children:(0,A.jsx)(T,{...e,style:{width:300}})})},H={name:`AutoSelectFirstOption`,parameters:{docs:{description:{story:`When autoSelectDefault is enabled but 'default' resource group doesn't exist, automatically selects the first available option.`}}},args:{projectName:`test-project`,autoSelectDefault:!0,placeholder:`Select resource group`},render:e=>(0,A.jsx)(I,{scalingGroups:[{name:`gpu-cluster`},{name:`cpu-only`}],children:(0,A.jsx)(T,{...e,style:{width:300}})})},U={name:`CustomFilter`,parameters:{docs:{description:{story:`Uses custom filter function to show only resource groups containing "gpu" in their name.`}}},args:{projectName:`test-project`,placeholder:`Select GPU resource group`,filter:e=>e.includes(`gpu`)},render:e=>(0,A.jsx)(I,{children:(0,A.jsx)(T,{...e,style:{width:300}})})},W={name:`ManyResourceGroups`,parameters:{docs:{description:{story:`Demonstrates the component with 15 resource groups, showing scrollable dropdown behavior.`}}},args:{projectName:`test-project`,placeholder:`Select from 15 resource groups`,showSearch:!0},render:e=>(0,A.jsx)(I,{scalingGroups:M,children:(0,A.jsx)(T,{...e,style:{width:300}})})},G=[`Default`,`AutoSelectDefault`,`WithSearch`,`Empty`,`AutoSelectWithoutDefault`,`WithCustomFilter`,`ManyOptions`],R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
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
}`,...R.parameters?.docs?.source},description:{story:`Basic usage showing 4 resource groups with auto-selection disabled.`,...R.parameters?.docs?.description}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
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
}`,...z.parameters?.docs?.source},description:{story:`Auto-selects 'default' resource group on mount.`,...z.parameters?.docs?.description}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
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
}`,...B.parameters?.docs?.source},description:{story:`Shows search functionality with text highlighting.`,...B.parameters?.docs?.description}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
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
}`,...V.parameters?.docs?.source},description:{story:`Empty state when no resource groups are available.`,...V.parameters?.docs?.description}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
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
}`,...H.parameters?.docs?.source},description:{story:`Auto-select when 'default' doesn't exist - selects first option.`,...H.parameters?.docs?.description}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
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
}`,...U.parameters?.docs?.source},description:{story:`Using custom filter function to show only GPU resource groups.`,...U.parameters?.docs?.description}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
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
}`,...W.parameters?.docs?.source},description:{story:`Many resource groups with scrollable dropdown.`,...W.parameters?.docs?.description}}}})))()}K();export{z as AutoSelectDefault,H as AutoSelectWithoutDefault,R as Default,V as Empty,W as ManyOptions,U as WithCustomFilter,B as WithSearch,G as __namedExportsOrder,L as default};