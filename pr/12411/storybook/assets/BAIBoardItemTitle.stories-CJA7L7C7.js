import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{t}from"./jsx-runtime-MKhVqBIO.js";import{n,t as r}from"./createLucideIcon-BXqG86fR.js";import{n as i,t as a}from"./rotate-cw-L-Bh31u8.js";import{n as o,t as s}from"./Heading-Crn136Rp.js";import{n as c,t as l}from"./BAIFlex-DnaoYTJ1.js";import{n as u,t as d}from"./BAIBoardItemTitle-BF1hPeD-.js";import{n as f,t as p}from"./BAIButton-rosPxg1S.js";import{n as m,t as h}from"./Token-C2_nwo4Y.js";var g,_;function v(){return(v=e((()=>{n(),g={name:`settings`,size:24,node:[[`path`,{d:`M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915`,key:`1i5ecw`}],[`circle`,{cx:`12`,cy:`12`,r:`3`,key:`1v7zrd`}]]},g.node,_=r(g)})))()}var y,b,x,S,C,w,T,E,D,O,k;function A(){return(A=e((()=>{u(),f(),c(),o(),m(),v(),i(),y=t(),b={title:`Board/BAIBoardItemTitle`,component:d,tags:[`autodocs`],parameters:{layout:`padded`,docs:{description:{component:`BAIBoardItemTitle is the title row of a board item; inside a BAIBoard item it renders into the row the board pads. It provides a consistent layout with a title, optional tooltip, and extra content area.`}}},argTypes:{title:{description:`The main title content - can be a string or React node`,control:{type:`text`}},tooltip:{description:`Optional tooltip content that appears on hover of the question mark icon`,control:{type:`text`}},extra:{description:`Additional content displayed on the right side of the header`,control:!1},style:{description:`Custom CSS styles for the header container`,control:!1}}},x={name:`Basic`,args:{title:`Board Item Title`},parameters:{docs:{description:{story:`Basic usage with just a title.`}}}},S={name:`WithTooltip`,args:{title:`Resource Usage`,tooltip:`This shows the current resource utilization of your compute sessions.`},parameters:{docs:{description:{story:`Title with a helpful tooltip that appears when hovering over the question mark icon.`}}}},C={name:`WithExtraContent`,args:{title:`Session Overview`,extra:(0,y.jsx)(p,{type:`primary`,size:`small`,children:`Refresh`})},parameters:{docs:{description:{story:`Title with extra content like buttons or controls in the right side.`}}}},w={name:`Complete`,args:{title:`Compute Sessions`,tooltip:`Active compute sessions in your environment`,extra:(0,y.jsxs)(l,{gap:`xs`,align:`center`,children:[(0,y.jsx)(h,{color:`blue`,label:`12 Active`}),(0,y.jsx)(p,{type:`text`,size:`small`,icon:(0,y.jsx)(a,{size:`1em`})}),(0,y.jsx)(p,{type:`text`,size:`small`,icon:(0,y.jsx)(_,{size:`1em`})})]})},parameters:{docs:{description:{story:`Complete example with title, tooltip, and complex extra content including tags and action buttons.`}}}},T={name:`CustomTitleNode`,args:{title:(0,y.jsxs)(l,{gap:`xs`,align:`center`,children:[(0,y.jsx)(s,{level:5,style:{margin:0,color:`#1890ff`},children:`Custom Styled Title`}),(0,y.jsx)(h,{color:`green`,label:`NEW`})]}),tooltip:`This demonstrates using a custom React node as title`},parameters:{docs:{description:{story:`Using a custom React node as title instead of a simple string.`}}}},E={name:`LongTitle`,args:{title:`Very Long Board Item Title That Might Wrap to Multiple Lines`,tooltip:`Long titles will wrap appropriately while maintaining proper alignment`,extra:(0,y.jsx)(p,{size:`small`,children:`Action`})},parameters:{docs:{description:{story:`Example with a long title that demonstrates text wrapping behavior.`}}}},D={name:`CustomStyling`,args:{title:`Styled Header`,tooltip:`Custom background and styling`,extra:(0,y.jsx)(p,{type:`primary`,size:`small`,children:`Custom`}),style:{backgroundColor:`#f0f8ff`,borderRadius:8,padding:16,border:`1px solid #d9d9d9`}},parameters:{docs:{description:{story:`Example with custom styling applied to the header container.`}}}},O={name:`MultipleActions`,args:{title:`Management Dashboard`,tooltip:`Comprehensive view of system resources and controls`,extra:(0,y.jsxs)(l,{gap:`xs`,align:`center`,children:[(0,y.jsx)(p,{size:`small`,children:`Export`}),(0,y.jsx)(p,{size:`small`,children:`Filter`}),(0,y.jsx)(p,{type:`primary`,size:`small`,children:`Create New`})]})},parameters:{docs:{description:{story:`Header with multiple action buttons in the extra area.`}}}},k=[`Default`,`WithTooltip`,`WithExtra`,`WithTooltipAndExtra`,`CustomTitle`,`LongTitle`,`CustomStyles`,`MultipleActions`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    title: 'Board Item Title'
  },
  parameters: {
    docs: {
      description: {
        story: 'Basic usage with just a title.'
      }
    }
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  name: 'WithTooltip',
  args: {
    title: 'Resource Usage',
    tooltip: 'This shows the current resource utilization of your compute sessions.'
  },
  parameters: {
    docs: {
      description: {
        story: 'Title with a helpful tooltip that appears when hovering over the question mark icon.'
      }
    }
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  name: 'WithExtraContent',
  args: {
    title: 'Session Overview',
    extra: <BAIButton type="primary" size="small">
        Refresh
      </BAIButton>
  },
  parameters: {
    docs: {
      description: {
        story: 'Title with extra content like buttons or controls in the right side.'
      }
    }
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  name: 'Complete',
  args: {
    title: 'Compute Sessions',
    tooltip: 'Active compute sessions in your environment',
    extra: <BAIFlex gap="xs" align="center">
        <Token color="blue" label="12 Active" />
        <BAIButton type="text" size="small" icon={<RotateCw size="1em" />} />
        <BAIButton type="text" size="small" icon={<Settings size="1em" />} />
      </BAIFlex>
  },
  parameters: {
    docs: {
      description: {
        story: 'Complete example with title, tooltip, and complex extra content including tags and action buttons.'
      }
    }
  }
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  name: 'CustomTitleNode',
  args: {
    title: <BAIFlex gap="xs" align="center">
        <Heading level={5} style={{
        margin: 0,
        color: '#1890ff'
      }}>
          Custom Styled Title
        </Heading>
        <Token color="green" label="NEW" />
      </BAIFlex>,
    tooltip: 'This demonstrates using a custom React node as title'
  },
  parameters: {
    docs: {
      description: {
        story: 'Using a custom React node as title instead of a simple string.'
      }
    }
  }
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  name: 'LongTitle',
  args: {
    title: 'Very Long Board Item Title That Might Wrap to Multiple Lines',
    tooltip: 'Long titles will wrap appropriately while maintaining proper alignment',
    extra: <BAIButton size="small">Action</BAIButton>
  },
  parameters: {
    docs: {
      description: {
        story: 'Example with a long title that demonstrates text wrapping behavior.'
      }
    }
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  name: 'CustomStyling',
  args: {
    title: 'Styled Header',
    tooltip: 'Custom background and styling',
    extra: <BAIButton type="primary" size="small">
        Custom
      </BAIButton>,
    style: {
      backgroundColor: '#f0f8ff',
      borderRadius: 8,
      padding: 16,
      border: '1px solid #d9d9d9'
    }
  },
  parameters: {
    docs: {
      description: {
        story: 'Example with custom styling applied to the header container.'
      }
    }
  }
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: 'MultipleActions',
  args: {
    title: 'Management Dashboard',
    tooltip: 'Comprehensive view of system resources and controls',
    extra: <BAIFlex gap="xs" align="center">
        <BAIButton size="small">Export</BAIButton>
        <BAIButton size="small">Filter</BAIButton>
        <BAIButton type="primary" size="small">
          Create New
        </BAIButton>
      </BAIFlex>
  },
  parameters: {
    docs: {
      description: {
        story: 'Header with multiple action buttons in the extra area.'
      }
    }
  }
}`,...O.parameters?.docs?.source}}}})))()}A();export{D as CustomStyles,T as CustomTitle,x as Default,E as LongTitle,O as MultipleActions,C as WithExtra,S as WithTooltip,w as WithTooltipAndExtra,k as __namedExportsOrder,b as default};