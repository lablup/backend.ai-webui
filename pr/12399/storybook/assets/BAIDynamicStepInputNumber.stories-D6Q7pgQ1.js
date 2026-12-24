import{a as e,n as t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{t as r}from"./compiler-runtime-DU4U6aph.js";import{t as i}from"./jsx-runtime-MKhVqBIO.js";import{n as a,t as o}from"./useBAIi18n-BWXLxPh2.js";import{a as s,i as c}from"./context-CGhBtiJP.js";import{n as l,t as u}from"./BAIFlex-Bj0wA43N.js";import{n as d,r as f,t as p}from"./astryxLabel-BhxDda3M.js";import{n as m,t as h}from"./NumberInput-BKnCH9Rx.js";import{n as g,o as _,r as v,s as y,t as b}from"./NumberStepper-NaykGo6d.js";function x({steps:e,value:t,defaultValue:n,onChange:r,min:i,max:a,units:o,label:s,isLabelHidden:c=!1,placeholder:l,isDisabled:u,increaseLabel:d,decreaseLabel:f,className:p,style:m}){let[g,y]=(0,S.useState)(n??e[0]??0),x=t!==void 0,w=x?t:g,T=e=>{x||y(e),r?.(e)},E=t=>{let n=v(e,w,t);if(n<0||n>=e.length)return;let r=[...e].sort((e,t)=>e-t)[n]??w;i!==void 0&&r<i?r=i:a!==void 0&&r>a&&(r=a),T(r)};return(0,C.jsxs)(_,{label:s,isLabelHidden:c,isDisabled:u,className:p,style:m,children:[(0,C.jsx)(h,{label:s,isLabelHidden:!0,value:w,onChange:e=>T(e??0),onKeyDown:e=>{u||(e.key===`ArrowUp`||e.key===`ArrowDown`)&&(e.preventDefault(),E(e.key===`ArrowUp`?`up`:`down`))},min:i,max:a,units:o,placeholder:l,isDisabled:u,width:`100%`}),(0,C.jsx)(b,{onStep:E,isDisabled:u,increaseLabel:d,decreaseLabel:f})]})}var S,C;function w(){return(w=t((()=>{S=n(),y(),m(),g(),C=i(),x.displayName=`StepNumberInput`})))()}var T,E,D,O,k;function A(){return(A=t((()=>{T=r(),c(),p(),o(),w(),E=e(n(),1),D=i(),O=[0,.0625,.125,.25,.5,.75,1,2,4,8,16,32,64,128,256,512,1024,2048,4096,8192,16384,32768,65536],k=e=>{let t=(0,T.c)(21),{dynamicSteps:n,value:r,onChange:i,min:o,max:c,placeholder:l,disabled:u,addonAfter:p,label:m,isLabelHidden:h,increaseLabel:g,decreaseLabel:_,defaultValue:v}=e,y=n===void 0?O:n,{t:b}=a(),S=E.useContext(s).label,C;t[0]===p?C=t[1]:(C=p===void 0?void 0:d(p),t[0]=p,t[1]=C);let w;t[2]!==S||t[3]!==m||t[4]!==l||t[5]!==b?(w=f(m,S,l)||b(`general.Select`),t[2]=S,t[3]=m,t[4]=l,t[5]=b,t[6]=w):w=t[6];let k=h??m===void 0,A;return t[7]!==_||t[8]!==v||t[9]!==u||t[10]!==y||t[11]!==g||t[12]!==c||t[13]!==o||t[14]!==i||t[15]!==l||t[16]!==C||t[17]!==w||t[18]!==k||t[19]!==r?(A=(0,D.jsx)(x,{steps:y,value:r,defaultValue:v,onChange:i,min:o,max:c,placeholder:l,isDisabled:u,units:C,label:w,isLabelHidden:k,increaseLabel:g,decreaseLabel:_}),t[7]=_,t[8]=v,t[9]=u,t[10]=y,t[11]=g,t[12]=c,t[13]=o,t[14]=i,t[15]=l,t[16]=C,t[17]=w,t[18]=k,t[19]=r,t[20]=A):A=t[20],A}})))()}var j,M,N,P,F,I,L,R,z,B,V;function H(){return(H=t((()=>{A(),l(),j=n(),M=i(),N={title:`Input/BAIDynamicStepInputNumber`,component:k,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`
**BAIDynamicStepInputNumber** extends [Ant Design InputNumber](https://ant.design/components/input-number) with dynamic step functionality.

## BAI-Specific Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`dynamicSteps\` | \`number[]\` | \`[0, 0.0625, 0.125, 0.25, 0.5, 0.75, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536]\` | Array of step values for arrow up/down navigation |

## Features
- **Dynamic Stepping**: Use arrow up/down to navigate through custom step values instead of fixed increments
- **Boundary Respect**: Automatically clips to min/max values when stepping
- **Resource Allocation**: Ideal for CPU cores, memory (GiB), GPU counts with non-linear increments

## Usage
\`\`\`tsx
<BAIDynamicStepInputNumber
  value={value}
  onChange={setValue}
  dynamicSteps={[0, 0.5, 1, 2, 4, 8, 16, 32]}
  min={0}
  max={32}
/>
\`\`\`

For all other props, refer to [Ant Design InputNumber](https://ant.design/components/input-number).
        `}}},argTypes:{dynamicSteps:{control:{type:`object`},description:`Array of step values to use when clicking arrow up/down buttons`,table:{type:{summary:`number[]`},defaultValue:{summary:`[0, 0.0625, 0.125, 0.25, 0.5, 0.75, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536]`}}},value:{control:{type:`number`},description:`Current value`,table:{type:{summary:`number`}}},onChange:{action:`changed`,description:`Callback when value changes`},min:{control:{type:`number`},description:`Minimum value`,table:{type:{summary:`number`}}},max:{control:{type:`number`},description:`Maximum value`,table:{type:{summary:`number`}}},disabled:{control:{type:`boolean`},description:`Whether the input is disabled`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},placeholder:{control:{type:`text`},description:`Placeholder text`,table:{type:{summary:`string`}}}}},P={name:`Basic`,parameters:{docs:{description:{story:`Basic usage demonstrating dynamic stepping. Click arrow up/down buttons to navigate through predefined step values: 0, 0.0625, 0.125, 0.25, 0.5, 0.75, 1, 2, 4, 8, 16, etc.`}}},render:()=>{let[e,t]=(0,j.useState)(1);return(0,M.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,M.jsx)(k,{value:e,onChange:e=>t(e),placeholder:`Enter value or use arrows`}),(0,M.jsxs)(`div`,{children:[`Current value: `,e]})]})}},F={name:`CPUCoreAllocation`,parameters:{docs:{description:{story:`Example for CPU core allocation with custom steps: 0, 0.5, 1, 2, 4, 8, 16, 32. Useful for fractional CPU allocation.`}}},render:()=>{let[e,t]=(0,j.useState)(1);return(0,M.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,M.jsx)(k,{value:e,onChange:e=>t(e),dynamicSteps:[0,.5,1,2,4,8,16,32],min:0,max:32,placeholder:`CPU cores`}),(0,M.jsxs)(`div`,{children:[`Selected CPU cores: `,e]})]})}},I={name:`MemoryAllocation`,parameters:{docs:{description:{story:`Example for memory (GiB) allocation with custom steps: 0, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256. Ideal for exponential resource scaling.`}}},render:()=>{let[e,t]=(0,j.useState)(4);return(0,M.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,M.jsx)(k,{value:e,onChange:e=>t(e),dynamicSteps:[0,.5,1,2,4,8,16,32,64,128,256],min:0,max:256,placeholder:`Memory (GiB)`,addonAfter:`GiB`}),(0,M.jsxs)(`div`,{children:[`Selected memory: `,e,` GiB`]})]})}},L={name:`GPUAllocation`,parameters:{docs:{description:{story:`Example for GPU count allocation with custom steps: 0, 1, 2, 4, 8. Useful for discrete GPU allocation.`}}},render:()=>{let[e,t]=(0,j.useState)(1);return(0,M.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,M.jsx)(k,{value:e,onChange:e=>t(e),dynamicSteps:[0,1,2,4,8],min:0,max:8,placeholder:`GPU count`}),(0,M.jsxs)(`div`,{children:[`Selected GPUs: `,e]})]})}},R={name:`BoundaryRespect`,parameters:{docs:{description:{story:`Demonstrates how dynamic steps respect min/max boundaries. Try stepping beyond boundaries to see automatic clipping.`}}},render:()=>{let[e,t]=(0,j.useState)(4);return(0,M.jsxs)(u,{direction:`column`,gap:`md`,children:[(0,M.jsx)(k,{value:e,onChange:e=>t(e),dynamicSteps:[0,1,2,4,8,16,32,64],min:2,max:32,placeholder:`Value between 2 and 32`}),(0,M.jsxs)(`div`,{children:[`Current value: `,e,` (min: 2, max: 32)`]})]})}},z={name:`DisabledState`,parameters:{docs:{description:{story:`Shows the component in a disabled state.`}}},render:()=>(0,M.jsx)(k,{value:8,onChange:()=>{},disabled:!0,placeholder:`Disabled input`})},B={name:`StepConfigurations`,parameters:{docs:{description:{story:`Compares different dynamic step configurations side by side. Each has different step values tailored for specific use cases.`}}},render:()=>{let[e,t]=(0,j.useState)(1),[n,r]=(0,j.useState)(4),[i,a]=(0,j.useState)(1);return(0,M.jsxs)(u,{direction:`column`,gap:`lg`,children:[(0,M.jsxs)(u,{direction:`column`,gap:`sm`,children:[(0,M.jsx)(`strong`,{children:`CPU Cores (fractional)`}),(0,M.jsx)(k,{value:e,onChange:e=>t(e),dynamicSteps:[0,.5,1,2,4,8,16],min:0,max:16,placeholder:`CPU`}),(0,M.jsxs)(`div`,{children:[`Value: `,e]})]}),(0,M.jsxs)(u,{direction:`column`,gap:`sm`,children:[(0,M.jsx)(`strong`,{children:`Memory GiB (exponential)`}),(0,M.jsx)(k,{value:n,onChange:e=>r(e),dynamicSteps:[0,1,2,4,8,16,32,64,128],min:0,max:128,placeholder:`Memory`,addonAfter:`GiB`}),(0,M.jsxs)(`div`,{children:[`Value: `,n,` GiB`]})]}),(0,M.jsxs)(u,{direction:`column`,gap:`sm`,children:[(0,M.jsx)(`strong`,{children:`GPU Count (discrete)`}),(0,M.jsx)(k,{value:i,onChange:e=>a(e),dynamicSteps:[0,1,2,4,8],min:0,max:8,placeholder:`GPU`}),(0,M.jsxs)(`div`,{children:[`Value: `,i]})]})]})}},V=[`Default`,`CPUCores`,`MemoryGiB`,`GPUCount`,`WithMinMax`,`Disabled`,`StepComparison`],P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Basic usage demonstrating dynamic stepping. Click arrow up/down buttons to navigate through predefined step values: 0, 0.0625, 0.125, 0.25, 0.5, 0.75, 1, 2, 4, 8, 16, etc.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState(1);
    return <BAIFlex direction="column" gap="md">
        <BAIDynamicStepInputNumber value={value} onChange={newValue => setValue(newValue)} placeholder="Enter value or use arrows" />
        <div>Current value: {value}</div>
      </BAIFlex>;
  }
}`,...P.parameters?.docs?.source},description:{story:`Basic usage with default dynamic steps.
Try clicking arrow up/down buttons to see non-linear stepping.`,...P.parameters?.docs?.description}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: 'CPUCoreAllocation',
  parameters: {
    docs: {
      description: {
        story: 'Example for CPU core allocation with custom steps: 0, 0.5, 1, 2, 4, 8, 16, 32. Useful for fractional CPU allocation.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState(1);
    return <BAIFlex direction="column" gap="md">
        <BAIDynamicStepInputNumber value={value} onChange={newValue => setValue(newValue)} dynamicSteps={[0, 0.5, 1, 2, 4, 8, 16, 32]} min={0} max={32} placeholder="CPU cores" />
        <div>Selected CPU cores: {value}</div>
      </BAIFlex>;
  }
}`,...F.parameters?.docs?.source},description:{story:`Custom step values for CPU core allocation.`,...F.parameters?.docs?.description}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: 'MemoryAllocation',
  parameters: {
    docs: {
      description: {
        story: 'Example for memory (GiB) allocation with custom steps: 0, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256. Ideal for exponential resource scaling.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState(4);
    return <BAIFlex direction="column" gap="md">
        <BAIDynamicStepInputNumber value={value} onChange={newValue => setValue(newValue)} dynamicSteps={[0, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256]} min={0} max={256} placeholder="Memory (GiB)" addonAfter="GiB" />
        <div>Selected memory: {value} GiB</div>
      </BAIFlex>;
  }
}`,...I.parameters?.docs?.source},description:{story:`Custom step values for memory (GiB) allocation.`,...I.parameters?.docs?.description}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: 'GPUAllocation',
  parameters: {
    docs: {
      description: {
        story: 'Example for GPU count allocation with custom steps: 0, 1, 2, 4, 8. Useful for discrete GPU allocation.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState(1);
    return <BAIFlex direction="column" gap="md">
        <BAIDynamicStepInputNumber value={value} onChange={newValue => setValue(newValue)} dynamicSteps={[0, 1, 2, 4, 8]} min={0} max={8} placeholder="GPU count" />
        <div>Selected GPUs: {value}</div>
      </BAIFlex>;
  }
}`,...L.parameters?.docs?.source},description:{story:`Custom step values for GPU count allocation.`,...L.parameters?.docs?.description}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: 'BoundaryRespect',
  parameters: {
    docs: {
      description: {
        story: 'Demonstrates how dynamic steps respect min/max boundaries. Try stepping beyond boundaries to see automatic clipping.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState(4);
    return <BAIFlex direction="column" gap="md">
        <BAIDynamicStepInputNumber value={value} onChange={newValue => setValue(newValue)} dynamicSteps={[0, 1, 2, 4, 8, 16, 32, 64]} min={2} max={32} placeholder="Value between 2 and 32" />
        <div>Current value: {value} (min: 2, max: 32)</div>
      </BAIFlex>;
  }
}`,...R.parameters?.docs?.source},description:{story:`Input with min/max boundaries.
Steps will respect boundaries when clicking arrows.`,...R.parameters?.docs?.description}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: 'DisabledState',
  parameters: {
    docs: {
      description: {
        story: 'Shows the component in a disabled state.'
      }
    }
  },
  render: () => {
    return <BAIDynamicStepInputNumber value={8} onChange={() => {}} disabled placeholder="Disabled input" />;
  }
}`,...z.parameters?.docs?.source},description:{story:`Disabled state.`,...z.parameters?.docs?.description}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: 'StepConfigurations',
  parameters: {
    docs: {
      description: {
        story: 'Compares different dynamic step configurations side by side. Each has different step values tailored for specific use cases.'
      }
    }
  },
  render: () => {
    const [cpuValue, setCpuValue] = useState(1);
    const [memValue, setMemValue] = useState(4);
    const [gpuValue, setGpuValue] = useState(1);
    return <BAIFlex direction="column" gap="lg">
        <BAIFlex direction="column" gap="sm">
          <strong>CPU Cores (fractional)</strong>
          <BAIDynamicStepInputNumber value={cpuValue} onChange={v => setCpuValue(v)} dynamicSteps={[0, 0.5, 1, 2, 4, 8, 16]} min={0} max={16} placeholder="CPU" />
          <div>Value: {cpuValue}</div>
        </BAIFlex>

        <BAIFlex direction="column" gap="sm">
          <strong>Memory GiB (exponential)</strong>
          <BAIDynamicStepInputNumber value={memValue} onChange={v => setMemValue(v)} dynamicSteps={[0, 1, 2, 4, 8, 16, 32, 64, 128]} min={0} max={128} placeholder="Memory" addonAfter="GiB" />
          <div>Value: {memValue} GiB</div>
        </BAIFlex>

        <BAIFlex direction="column" gap="sm">
          <strong>GPU Count (discrete)</strong>
          <BAIDynamicStepInputNumber value={gpuValue} onChange={v => setGpuValue(v)} dynamicSteps={[0, 1, 2, 4, 8]} min={0} max={8} placeholder="GPU" />
          <div>Value: {gpuValue}</div>
        </BAIFlex>
      </BAIFlex>;
  }
}`,...B.parameters?.docs?.source},description:{story:`Comparison of different step configurations.`,...B.parameters?.docs?.description}}}})))()}H();export{F as CPUCores,P as Default,z as Disabled,L as GPUCount,I as MemoryGiB,B as StepComparison,R as WithMinMax,V as __namedExportsOrder,N as default};