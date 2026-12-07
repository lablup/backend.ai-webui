import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{h as r,m as i}from"./iframe-C6royLtZ.js";import{n as a,t as o}from"./BAIFlex-DnaoYTJ1.js";import{n as s,t as c}from"./BAISelect-DsBK_Lj5.js";var l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w;function T(){return(T=e((()=>{a(),s(),r(),l=t(),u=n(),d={title:`Select/BAISelect`,component:c,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:"\n**BAISelect** extends [Ant Design Select](https://ant.design/components/select).\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `ghost` | `boolean` | `false` | Transparent background style |\n| `autoSelectOption` | `boolean \\| (options) => value` | - | Auto-select first option when empty |\n| `tooltip` | `string` | `''` | Tooltip text for the select |\n| `footer` | `ReactNode \\| string` | - | Custom footer in dropdown |\n| `endReached` | `() => void` | - | Callback when scroll reaches end |\n| `searchAction` | `(value: string) => Promise<void>` | - | Async search with transition |\n| `atBottomThreshold` | `number` | `30` | Threshold for bottom detection (px) |\n| `atBottomStateChange` | `(atBottom: boolean) => void` | - | Callback for bottom state changes |\n| `showTooltipOnEllipsis` | `boolean` | `true` | Single mode, text triggers (not rich `optionLabelProp=\"children\"`): whole selected label in a tooltip while the trigger truncates it |\n\nThere is no `header` prop. To put a title above options, group them (`{ label, options }` or `BAISelectOptionGroup`); each group renders as a section with its label as the title.\n\nFor all other props, refer to [Ant Design Select](https://ant.design/components/select).\n        "}}},argTypes:{showTooltipOnEllipsis:{control:{type:`boolean`},description:`Single mode, text triggers only (not rich optionLabelProp="children"): shows the whole selected label in a tooltip while the trigger truncates it`,table:{type:{summary:`boolean`},defaultValue:{summary:`true`}}},ghost:{control:{type:`boolean`},description:`Transparent background style`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}},autoSelectOption:{control:{type:`boolean`},description:`Auto-select first option when value is empty`,table:{type:{summary:`boolean | (options) => value`},defaultValue:{summary:`-`}}},tooltip:{control:{type:`text`},description:`Tooltip text displayed on hover`,table:{type:{summary:`string`},defaultValue:{summary:`''`}}},footer:{control:!1,description:`Custom footer content in dropdown`,table:{type:{summary:`ReactNode | string`},defaultValue:{summary:`-`}}},endReached:{control:!1,description:`Callback when scroll reaches end (for infinite scroll)`,table:{type:{summary:`() => void`},defaultValue:{summary:`-`}}},searchAction:{control:!1,description:`Async search action with React transition`,table:{type:{summary:`(value: string) => Promise<void>`},defaultValue:{summary:`-`}}},atBottomThreshold:{control:{type:`number`},description:`Threshold for bottom detection in pixels`,table:{type:{summary:`number`},defaultValue:{summary:`30`}}},atBottomStateChange:{control:!1,description:`Callback for bottom state changes`,table:{type:{summary:`(atBottom: boolean) => void`},defaultValue:{summary:`-`}}}}},f=[{label:`Option 1`,value:`option1`},{label:`Option 2`,value:`option2`},{label:`Option 3`,value:`option3`},{label:`Option 4`,value:`option4`}],p=[{label:`cr.backend.ai/stable/python-tensorflow:2.15-py311-cuda12.3`,value:`long`},{label:`Short`,value:`short`}],m={name:`Basic`,args:{options:f,placeholder:`Select an option`,style:{width:200},ghost:!1,autoSelectOption:!1}},h={render:()=>(0,u.jsxs)(o,{direction:`column`,gap:`md`,style:{padding:24,background:`#1890ff`},children:[(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{style:{color:`white`},children:`Ghost Style (Transparent)`}),(0,u.jsx)(c,{options:f,placeholder:`Select option`,ghost:!0,style:{width:200}})]}),(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{style:{color:`white`},children:`Normal Style`}),(0,u.jsx)(c,{options:f,placeholder:`Select option`,ghost:!1,style:{width:200}})]})]})},g={render:()=>{let[e,t]=(0,l.useState)(),[n,r]=(0,l.useState)();return(0,u.jsxs)(o,{direction:`column`,gap:`md`,children:[(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Auto-select enabled (first option selected)`}),(0,u.jsx)(c,{options:f,placeholder:`Auto-selects first option`,autoSelectOption:!0,value:e,onChange:t,style:{width:250}}),(0,u.jsxs)(i,{type:`secondary`,children:[`Selected: `,e||`None`]})]}),(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Auto-select disabled`}),(0,u.jsx)(c,{options:f,placeholder:`Select manually`,autoSelectOption:!1,value:n,onChange:r,style:{width:250}}),(0,u.jsxs)(i,{type:`secondary`,children:[`Selected: `,n||`None`]})]})]})}},_={render:()=>(0,u.jsx)(o,{direction:`column`,gap:`md`,children:(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Hover over the select to see tooltip`}),(0,u.jsx)(c,{options:f,placeholder:`Select an option`,tooltip:`This is a helpful tooltip message`,style:{width:250}})]})})},v={name:`MultipleSelectionTooltip`,parameters:{docs:{description:{story:'In multiple mode the trigger names three labels, then "+N". With `showSelectedOptionsTooltip`, hovering or focusing it lists every selected label; without it there is no tooltip.'}}},render:()=>(0,u.jsxs)(o,{direction:`column`,gap:`md`,children:[(0,u.jsx)(c,{mode:`multiple`,"aria-label":`With tooltip`,showSelectedOptionsTooltip:!0,options:f,defaultValue:[`option1`,`option2`,`option3`,`option4`],style:{width:250}}),(0,u.jsx)(c,{mode:`multiple`,"aria-label":`Without tooltip`,options:f,defaultValue:[`option1`,`option2`,`option3`,`option4`],style:{width:250}})]})},y={name:`TruncatedValueTooltip`,tags:[`no-vrt`],parameters:{docs:{description:{story:"In single mode a selected label the trigger cuts off with an ellipsis is shown whole in a tooltip on hover or focus. It is on by default; `showTooltipOnEllipsis={false}` turns it off. A label that fits gets no tooltip."}}},render:()=>{let[e,t]=(0,l.useState)(`long`),[n,r]=(0,l.useState)(`long`),[i,a]=(0,l.useState)(`short`);return(0,u.jsxs)(o,{direction:`column`,gap:`md`,children:[(0,u.jsx)(c,{"aria-label":`Truncated, with tooltip`,options:p,value:e,onChange:t,style:{width:200}}),(0,u.jsx)(c,{"aria-label":`Truncated, tooltip off`,showTooltipOnEllipsis:!1,options:p,value:n,onChange:r,style:{width:200}}),(0,u.jsx)(c,{"aria-label":`Fits, no tooltip`,options:p,value:i,onChange:a,style:{width:200}})]})}},b={render:()=>(0,u.jsxs)(o,{direction:`column`,gap:`md`,children:[(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Select with custom footer (string)`}),(0,u.jsx)(c,{options:f,placeholder:`Open dropdown to see footer`,footer:`Total: 4 options`,style:{width:250}})]}),(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Select with custom footer (ReactNode)`}),(0,u.jsx)(c,{options:f,placeholder:`Open dropdown`,footer:(0,u.jsx)(i,{type:`secondary`,style:{fontSize:`12px`},children:`Custom footer content`}),style:{width:250}})]})]})},x={render:()=>{let[e,t]=(0,l.useState)(Array.from({length:20},(e,t)=>({label:`Option ${t+1}`,value:`option${t+1}`}))),[n,r]=(0,l.useState)(!1);return(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Scroll to bottom to load more options`}),(0,u.jsx)(c,{options:e,placeholder:`Scroll down to load more`,endReached:()=>{n||(r(!0),setTimeout(()=>{let n=e.length,i=Array.from({length:10},(e,t)=>({label:`Option ${n+t+1}`,value:`option${n+t+1}`}));t([...e,...i]),r(!1)},1e3))},loading:n,footer:n?`Loading more...`:`${e.length} options loaded`,style:{width:250}})]})}},S={render:()=>{let[e,t]=(0,l.useState)(f);return(0,u.jsxs)(o,{direction:`column`,gap:`xs`,children:[(0,u.jsx)(i,{children:`Type to search with async action`}),(0,u.jsx)(c,{options:e,placeholder:`Type to search...`,searchAction:async e=>{if(await new Promise(e=>setTimeout(e,500)),!e)t(f);else{let n=f.filter(t=>t.label.toLowerCase().includes(e.toLowerCase()));t(n)}},showSearch:!0,filterOption:!1,style:{width:250}})]})}},C={name:`Disabled Option With Reason`,args:{options:[{label:`AK1A2B3C4D`,value:`ak1`},{label:`AK9Z8Y7X6W`,value:`ak2`,disabled:{reason:`This keypair is inactive.`}},{label:`AK5E6F7G8H`,value:`ak3`}],placeholder:`Select an access key`,style:{width:280}}},w=[`Default`,`GhostStyle`,`AutoSelectOption`,`WithTooltip`,`MultipleSelectionTooltip`,`TruncatedValueTooltip`,`WithFooter`,`InfiniteScroll`,`AsyncSearch`,`DisabledOptionReason`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    options: sampleOptions,
    placeholder: 'Select an option',
    style: {
      width: 200
    },
    ghost: false,
    autoSelectOption: false
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md" style={{
    padding: 24,
    background: '#1890ff'
  }}>
      <BAIFlex direction="column" gap="xs">
        <BAIText style={{
        color: 'white'
      }}>Ghost Style (Transparent)</BAIText>
        <BAISelect options={sampleOptions} placeholder="Select option" ghost={true} style={{
        width: 200
      }} />
      </BAIFlex>
      <BAIFlex direction="column" gap="xs">
        <BAIText style={{
        color: 'white'
      }}>Normal Style</BAIText>
        <BAISelect options={sampleOptions} placeholder="Select option" ghost={false} style={{
        width: 200
      }} />
      </BAIFlex>
    </BAIFlex>
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [value1, setValue1] = useState<string>();
    const [value2, setValue2] = useState<string>();
    return <BAIFlex direction="column" gap="md">
        <BAIFlex direction="column" gap="xs">
          <BAIText>Auto-select enabled (first option selected)</BAIText>
          <BAISelect options={sampleOptions} placeholder="Auto-selects first option" autoSelectOption={true} value={value1} onChange={setValue1} style={{
          width: 250
        }} />
          <BAIText type="secondary">Selected: {value1 || 'None'}</BAIText>
        </BAIFlex>
        <BAIFlex direction="column" gap="xs">
          <BAIText>Auto-select disabled</BAIText>
          <BAISelect options={sampleOptions} placeholder="Select manually" autoSelectOption={false} value={value2} onChange={setValue2} style={{
          width: 250
        }} />
          <BAIText type="secondary">Selected: {value2 || 'None'}</BAIText>
        </BAIFlex>
      </BAIFlex>;
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md">
      <BAIFlex direction="column" gap="xs">
        <BAIText>Hover over the select to see tooltip</BAIText>
        <BAISelect options={sampleOptions} placeholder="Select an option" tooltip="This is a helpful tooltip message" style={{
        width: 250
      }} />
      </BAIFlex>
    </BAIFlex>
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: 'MultipleSelectionTooltip',
  parameters: {
    docs: {
      description: {
        story: 'In multiple mode the trigger names three labels, then "+N". With \`showSelectedOptionsTooltip\`, hovering or focusing it lists every selected label; without it there is no tooltip.'
      }
    }
  },
  render: () => <BAIFlex direction="column" gap="md">
      <BAISelect mode="multiple" aria-label="With tooltip" showSelectedOptionsTooltip options={sampleOptions} defaultValue={['option1', 'option2', 'option3', 'option4']} style={{
      width: 250
    }} />
      <BAISelect mode="multiple" aria-label="Without tooltip" options={sampleOptions} defaultValue={['option1', 'option2', 'option3', 'option4']} style={{
      width: 250
    }} />
    </BAIFlex>
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: 'TruncatedValueTooltip',
  // The tooltip needs a hover, so a still frame shows only the triggers.
  tags: ['no-vrt'],
  parameters: {
    docs: {
      description: {
        story: 'In single mode a selected label the trigger cuts off with an ellipsis is shown whole in a tooltip on hover or focus. It is on by default; \`showTooltipOnEllipsis={false}\` turns it off. A label that fits gets no tooltip.'
      }
    }
  },
  render: () => {
    const [withTooltip, setWithTooltip] = useState('long');
    const [tooltipOff, setTooltipOff] = useState('long');
    const [fits, setFits] = useState('short');
    return <BAIFlex direction="column" gap="md">
        <BAISelect aria-label="Truncated, with tooltip" options={sampleTruncatableOptions} value={withTooltip} onChange={setWithTooltip} style={{
        width: 200
      }} />
        <BAISelect aria-label="Truncated, tooltip off" showTooltipOnEllipsis={false} options={sampleTruncatableOptions} value={tooltipOff} onChange={setTooltipOff} style={{
        width: 200
      }} />
        <BAISelect aria-label="Fits, no tooltip" options={sampleTruncatableOptions} value={fits} onChange={setFits} style={{
        width: 200
      }} />
      </BAIFlex>;
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md">
      <BAIFlex direction="column" gap="xs">
        <BAIText>Select with custom footer (string)</BAIText>
        <BAISelect options={sampleOptions} placeholder="Open dropdown to see footer" footer="Total: 4 options" style={{
        width: 250
      }} />
      </BAIFlex>
      <BAIFlex direction="column" gap="xs">
        <BAIText>Select with custom footer (ReactNode)</BAIText>
        <BAISelect options={sampleOptions} placeholder="Open dropdown" footer={<BAIText type="secondary" style={{
        fontSize: '12px'
      }}>
              Custom footer content
            </BAIText>} style={{
        width: 250
      }} />
      </BAIFlex>
    </BAIFlex>
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [options, setOptions] = useState(Array.from({
      length: 20
    }, (_, i) => ({
      label: \`Option \${i + 1}\`,
      value: \`option\${i + 1}\`
    })));
    const [loading, setLoading] = useState(false);
    const handleEndReached = () => {
      if (loading) return;
      setLoading(true);
      // Simulate loading more options
      setTimeout(() => {
        const currentLength = options.length;
        const newOptions = Array.from({
          length: 10
        }, (_, i) => ({
          label: \`Option \${currentLength + i + 1}\`,
          value: \`option\${currentLength + i + 1}\`
        }));
        setOptions([...options, ...newOptions]);
        setLoading(false);
      }, 1000);
    };
    return <BAIFlex direction="column" gap="xs">
        <BAIText>Scroll to bottom to load more options</BAIText>
        <BAISelect options={options} placeholder="Scroll down to load more" endReached={handleEndReached} loading={loading} footer={loading ? 'Loading more...' : \`\${options.length} options loaded\`} style={{
        width: 250
      }} />
      </BAIFlex>;
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [options, setOptions] = useState(sampleOptions);
    const handleSearch = async (value: string) => {
      // Simulate async search
      await new Promise(resolve => setTimeout(resolve, 500));
      if (!value) {
        setOptions(sampleOptions);
      } else {
        const filtered = sampleOptions.filter(opt => opt.label.toLowerCase().includes(value.toLowerCase()));
        setOptions(filtered);
      }
    };
    return <BAIFlex direction="column" gap="xs">
        <BAIText>Type to search with async action</BAIText>
        <BAISelect options={options} placeholder="Type to search..." searchAction={handleSearch} showSearch filterOption={false} style={{
        width: 250
      }} />
      </BAIFlex>;
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  name: 'Disabled Option With Reason',
  args: {
    options: [{
      label: 'AK1A2B3C4D',
      value: 'ak1'
    }, {
      label: 'AK9Z8Y7X6W',
      value: 'ak2',
      disabled: {
        reason: 'This keypair is inactive.'
      }
    }, {
      label: 'AK5E6F7G8H',
      value: 'ak3'
    }],
    placeholder: 'Select an access key',
    style: {
      width: 280
    }
  }
}`,...C.parameters?.docs?.source}}}})))()}T();export{S as AsyncSearch,g as AutoSelectOption,m as Default,C as DisabledOptionReason,h as GhostStyle,x as InfiniteScroll,v as MultipleSelectionTooltip,y as TruncatedValueTooltip,b as WithFooter,_ as WithTooltip,w as __namedExportsOrder,d as default};