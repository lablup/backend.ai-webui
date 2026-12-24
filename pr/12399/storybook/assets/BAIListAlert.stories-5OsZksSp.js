import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./map-BiKmjJiP.js";import{n as r,t as i}from"./range-DpMxMrtH.js";import{t as a}from"./jsx-runtime-MKhVqBIO.js";import{n as o,t as s}from"./BAIFlex-Bj0wA43N.js";import{n as c,t as l}from"./BAIListAlert-D8vVv0F8.js";var u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{o(),c(),n(),i(),u=a(),d={title:`Alert/BAIListAlert`,component:l,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:"\n**BAIListAlert** extends **BAIAlert** (and therefore [Ant Design Alert](https://ant.design/components/alert)).\n\nIt renders a standardized `ul` list inside the alert description — used to\nsummarize a list of items (e.g. selected resources) inside a modal. The list\nscrolls vertically once it exceeds `maxHeight`, so the modal never grows\nunbounded. Item count indication belongs in the consumer-provided `title`\nprop (i18n `count` interpolation).\n\n## BAI-Specific Props\n| Prop | Type | Default | Description |\n|------|------|---------|-------------|\n| `items` | `Array<{ key?: React.Key; content: ReactNode }>` | — | List entries rendered as `li` elements. `key` falls back to the array index |\n| `maxHeight` | `CSSProperties['maxHeight']` | `165` | Maximum height of the list before it scrolls vertically |\n\nFor all other props, refer to **BAIAlert** and [Ant Design Alert](https://ant.design/components/alert).\n        "}}},argTypes:{items:{control:!1,description:`List entries rendered as li elements; key falls back to the array index`,table:{type:{summary:`Array<{ key?: React.Key; content: ReactNode }>`}}},maxHeight:{control:{type:`number`},description:`Maximum height of the list before it scrolls vertically`,table:{type:{summary:`CSSProperties['maxHeight']`},defaultValue:{summary:`165`}}},type:{table:{disable:!0}},title:{table:{disable:!0}},showIcon:{table:{disable:!0}}}},f={name:`Basic`,args:{type:`info`,title:`The following projects will be updated`,showIcon:!0,items:[{key:`a`,content:`project-alpha`},{key:`b`,content:`project-beta`},{key:`c`,content:`project-gamma`}]},parameters:{docs:{description:{story:`Basic list summary inside an info alert.`}}}},p={args:{type:`warning`,title:`The following 30 users will be updated`,showIcon:!0,items:t(r(30),e=>({key:e,content:`user-${e+1}@example.com`}))},parameters:{docs:{description:{story:`A long list is capped at the default maxHeight (165px) and scrolls vertically, keeping the surrounding modal compact.`}}}},m={args:{type:`warning`,title:`Custom maxHeight of 80px`,showIcon:!0,maxHeight:80,items:t(r(10),e=>({key:e,content:`item-${e+1}`}))},parameters:{docs:{description:{story:`The scroll cap can be adjusted via the maxHeight prop.`}}}},h={render:()=>(0,u.jsxs)(s,{direction:`column`,gap:`md`,align:`stretch`,children:[(0,u.jsx)(l,{type:`warning`,showIcon:!0,title:`Warning: these users will be updated`,items:[{key:1,content:`admin@example.com`},{key:2,content:`user@example.com`}]}),(0,u.jsx)(l,{type:`info`,showIcon:!0,ghostInfoBg:!1,title:`Info: these projects will be updated`,items:[{key:1,content:`project-alpha`},{key:2,content:`project-beta`}]})]}),parameters:{docs:{description:{story:`Side-by-side comparison of warning and info (ghostInfoBg disabled) variants, matching the modal call sites.`}}}},g={args:{type:`info`,showIcon:!0,ghostInfoBg:!1,title:`3 folders are excluded because they cannot be deleted`,items:[{key:`f1`,content:`shared-folder`},{key:`f2`,content:`model-store`},{key:`f3`,content:`pipeline-data`}]},parameters:{docs:{description:{story:`Item count indication stays in the consumer-provided title (i18n count interpolation) — the component does not render counts itself.`}}}},_=[`Default`,`LongListWithScroll`,`CustomMaxHeight`,`AlertTypes`,`TitleWithCount`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    type: 'info',
    title: 'The following projects will be updated',
    showIcon: true,
    items: [{
      key: 'a',
      content: 'project-alpha'
    }, {
      key: 'b',
      content: 'project-beta'
    }, {
      key: 'c',
      content: 'project-gamma'
    }]
  },
  parameters: {
    docs: {
      description: {
        story: 'Basic list summary inside an info alert.'
      }
    }
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'warning',
    title: 'The following 30 users will be updated',
    showIcon: true,
    items: _.map(_.range(30), i => ({
      key: i,
      content: \`user-\${i + 1}@example.com\`
    }))
  },
  parameters: {
    docs: {
      description: {
        story: 'A long list is capped at the default maxHeight (165px) and scrolls vertically, keeping the surrounding modal compact.'
      }
    }
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'warning',
    title: 'Custom maxHeight of 80px',
    showIcon: true,
    maxHeight: 80,
    items: _.map(_.range(10), i => ({
      key: i,
      content: \`item-\${i + 1}\`
    }))
  },
  parameters: {
    docs: {
      description: {
        story: 'The scroll cap can be adjusted via the maxHeight prop.'
      }
    }
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md" align="stretch">
      <BAIListAlert type="warning" showIcon title="Warning: these users will be updated" items={[{
      key: 1,
      content: 'admin@example.com'
    }, {
      key: 2,
      content: 'user@example.com'
    }]} />
      <BAIListAlert type="info" showIcon ghostInfoBg={false} title="Info: these projects will be updated" items={[{
      key: 1,
      content: 'project-alpha'
    }, {
      key: 2,
      content: 'project-beta'
    }]} />
    </BAIFlex>,
  parameters: {
    docs: {
      description: {
        story: 'Side-by-side comparison of warning and info (ghostInfoBg disabled) variants, matching the modal call sites.'
      }
    }
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'info',
    showIcon: true,
    ghostInfoBg: false,
    title: '3 folders are excluded because they cannot be deleted',
    items: [{
      key: 'f1',
      content: 'shared-folder'
    }, {
      key: 'f2',
      content: 'model-store'
    }, {
      key: 'f3',
      content: 'pipeline-data'
    }]
  },
  parameters: {
    docs: {
      description: {
        story: 'Item count indication stays in the consumer-provided title (i18n count interpolation) — the component does not render counts itself.'
      }
    }
  }
}`,...g.parameters?.docs?.source}}}})))()}v();export{h as AlertTypes,m as CustomMaxHeight,f as Default,p as LongListWithScroll,g as TitleWithCount,_ as __namedExportsOrder,d as default};