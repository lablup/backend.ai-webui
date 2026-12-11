import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./react-DlPsW1c0.js";import{t as n}from"./jsx-runtime-MKhVqBIO.js";import{n as r,t as i}from"./createLucideIcon-BXqG86fR.js";import{i as a,n as o,r as s,t as c}from"./BAISegmentedControlItem-Bw--daGt.js";var l,u;function d(){return(d=e((()=>{r(),l={name:`layout-grid`,size:24,node:[[`rect`,{width:`7`,height:`7`,x:`3`,y:`3`,rx:`1`,key:`1g98yp`}],[`rect`,{width:`7`,height:`7`,x:`14`,y:`3`,rx:`1`,key:`6d4xhi`}],[`rect`,{width:`7`,height:`7`,x:`14`,y:`14`,rx:`1`,key:`nxv5o0`}],[`rect`,{width:`7`,height:`7`,x:`3`,y:`14`,rx:`1`,key:`1bb6yr`}]]},l.node,u=i(l)})))()}var f,p;function m(){return(m=e((()=>{r(),f={name:`list`,size:24,node:[[`path`,{d:`M3 5h.01`,key:`18ugdj`}],[`path`,{d:`M3 12h.01`,key:`nlz23k`}],[`path`,{d:`M3 19h.01`,key:`noohij`}],[`path`,{d:`M8 5h13`,key:`1pao27`}],[`path`,{d:`M8 12h13`,key:`1za7za`}],[`path`,{d:`M8 19h13`,key:`m83p4d`}]]},f.node,p=i(f)})))()}var h,g,_,v,y,b,x;function S(){return(S=e((()=>{a(),o(),d(),m(),h=t(),g=n(),_={title:`Input/BAISegmentedControlItem`,component:c,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:'\n**BAISegmentedControlItem** is one segment of `BAISegmentedControl`.\n\n## Features\n- `label` accepts a ReactNode, rendered as the segment\'s content\n- `isLabelHidden` hides a **string** label visually and keeps it as the accessible name (icon-only segments)\n- Other props (`value`, `icon`, `isDisabled`, …) pass through unchanged\n\n## Usage\n```tsx\n<BAISegmentedControl aria-label="View" value={view} onChange={setView}>\n  <BAISegmentedControlItem value="list" label="List" isLabelHidden icon={<ListIcon />} />\n  <BAISegmentedControlItem value="grid" label="Grid" isLabelHidden icon={<LayoutGridIcon />} />\n</BAISegmentedControl>\n```\n\n## Props\n| Name | Type | Default | Description |\n|------|------|---------|-------------|\n| label | `ReactNode` (`string` with `isLabelHidden`) | - | Segment content, or its accessible name when hidden |\n| isLabelHidden | `boolean` | `false` | Hide a string label visually |\n| value | `string` | - | The value the segment selects |\n        '}}},argTypes:{label:{control:!1,description:`Segment content.`},isLabelHidden:{control:!1,description:`Hides a string label visually.`,table:{type:{summary:`boolean`},defaultValue:{summary:`false`}}}},args:{value:`list`,label:`List`}},v={name:`Basic`,parameters:{docs:{description:{story:`Text segments.`}}},render:()=>{let[e,t]=(0,h.useState)(`single-node`);return(0,g.jsxs)(s,{"aria-label":`Cluster mode`,value:e,onChange:t,children:[(0,g.jsx)(c,{value:`single-node`,label:`Single node`}),(0,g.jsx)(c,{value:`multi-node`,label:`Multi node`})]})}},y={name:`Help`,parameters:{docs:{description:{story:"`help` adds a hover tooltip after the label and describes the segment; the accessible name stays the label."}}},render:()=>{let[e,t]=(0,h.useState)(`single-node`);return(0,g.jsxs)(s,{"aria-label":`Cluster mode`,value:e,onChange:t,children:[(0,g.jsx)(c,{value:`single-node`,label:`Single node`,help:`All containers on one agent.`}),(0,g.jsx)(c,{value:`multi-node`,label:`Multi node`})]})}},b={name:`IconOnly`,parameters:{docs:{description:{story:"Icon-only segments: `isLabelHidden` with a string label keeps the accessible name."}}},render:()=>{let[e,t]=(0,h.useState)(`list`);return(0,g.jsxs)(s,{"aria-label":`View`,value:e,onChange:t,children:[(0,g.jsx)(c,{value:`list`,label:`List`,isLabelHidden:!0,icon:(0,g.jsx)(p,{})}),(0,g.jsx)(c,{value:`grid`,label:`Grid`,isLabelHidden:!0,icon:(0,g.jsx)(u,{})})]})}},x=[`Default`,`WithHelp`,`IconOnly`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  parameters: {
    docs: {
      description: {
        story: 'Text segments.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState('single-node');
    return <BAISegmentedControl aria-label="Cluster mode" value={value} onChange={setValue}>
        <BAISegmentedControlItem value="single-node" label="Single node" />
        <BAISegmentedControlItem value="multi-node" label="Multi node" />
      </BAISegmentedControl>;
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: 'Help',
  parameters: {
    docs: {
      description: {
        story: '\`help\` adds a hover tooltip after the label and describes the segment; the accessible name stays the label.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState('single-node');
    return <BAISegmentedControl aria-label="Cluster mode" value={value} onChange={setValue}>
        <BAISegmentedControlItem value="single-node" label="Single node" help="All containers on one agent." />
        <BAISegmentedControlItem value="multi-node" label="Multi node" />
      </BAISegmentedControl>;
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  name: 'IconOnly',
  parameters: {
    docs: {
      description: {
        story: 'Icon-only segments: \`isLabelHidden\` with a string label keeps the accessible name.'
      }
    }
  },
  render: () => {
    const [value, setValue] = useState('list');
    return <BAISegmentedControl aria-label="View" value={value} onChange={setValue}>
        <BAISegmentedControlItem value="list" label="List" isLabelHidden icon={<ListIcon />} />
        <BAISegmentedControlItem value="grid" label="Grid" isLabelHidden icon={<LayoutGridIcon />} />
      </BAISegmentedControl>;
  }
}`,...b.parameters?.docs?.source}}}})))()}S();export{v as Default,b as IconOnly,y as WithHelp,x as __namedExportsOrder,_ as default};