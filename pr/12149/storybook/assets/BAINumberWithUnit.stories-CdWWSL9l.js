import{j as n}from"./iframe-Uas12Ye6.js";import{B as e}from"./BAICard-KWKx_iPq.js";import{B as i}from"./BAIFlex-BWUi6xpF.js";import{B as t}from"./BAINumberWithUnit-Cg_x46DI.js";import"./preload-helper-Dp1pzeXC.js";import"./astryxLabel-GvgnCHuM.js";import"./BAIButton-BGoYoeEJ.js";import"./BAITabList-9w71C-9d.js";import"./useDevWarning-BImoe4gb.js";import"./useListFocus-DT9NmLM3.js";import"./isRtlElement-B2-7SF8s.js";import"./rtlStyles-T4i24HtE.js";import"./VStack-TeZGjSe6.js";import"./Divider-C-PfxKrE.js";import"./index-BMC59BnE.js";import"./isNumber-r_p2Kupm.js";import"./toString-CeRnQsVo.js";import"./isSymbol-B8FNy-eT.js";import"./filter-C5A9GdNe.js";import"./_baseEach-BFtxM42X.js";import"./get-CzF7aku4.js";import"./_baseGet-Ba8oK2lL.js";import"./identity-DKeuBCMA.js";import"./isEmpty-gFxowHkP.js";const _={title:"Statistic/BAINumberWithUnit",component:t,tags:["autodocs"],parameters:{layout:"padded",docs:{description:{component:`
**BAINumberWithUnit** is a component that converts and displays numbers with size units in binary or decimal format.

## Features
- Binary (1024-based) or Decimal (1000-based) unit conversion
- Automatic unit selection when value rounds to 0 in target unit
- Styled unit display with secondary text color
- Optional postfix support

## Props
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`numberUnit\` | \`string\` | - | Input value with unit (e.g., "1024m", "2g", "512") |
| \`targetUnit\` | \`SizeUnit\` | - | Target unit: '', 'k', 'm', 'g', 't', 'p', 'e' |
| \`unitType\` | \`'binary' or 'decimal'\` | - | Binary (1024) or Decimal (1000) conversion |
| \`postfix\` | \`string\` | - | Optional postfix to append after number |

## Unit Types
- **Binary**: Base 1024 (KiB, MiB, GiB, TiB, PiB, EiB)
- **Decimal**: Base 1000 (KB, MB, GB, TB, PB, EB)
        `}}},argTypes:{numberUnit:{control:{type:"text"},description:'Input value with unit (e.g., "1024m", "2g")',table:{type:{summary:"string"}}},targetUnit:{control:{type:"select"},options:["","k","m","g","t","p","e"],description:"Target unit for conversion",table:{type:{summary:"SizeUnit"}}},unitType:{control:{type:"radio"},options:["binary","decimal"],description:"Binary (1024) or Decimal (1000) conversion",table:{type:{summary:"'binary' | 'decimal'"}}},postfix:{control:{type:"text"},description:"Optional postfix to append after number",table:{type:{summary:"string"}}}}},r={name:"Basic",args:{numberUnit:"1024m",targetUnit:"g",unitType:"binary"}},s={render:()=>n.jsxs(i,{direction:"column",gap:"md",children:[n.jsx(e,{size:"small",title:"1024 units: Binary vs Decimal",styles:{body:{paddingTop:0}},children:n.jsxs(i,{direction:"column",gap:"sm",children:[n.jsxs("div",{children:[n.jsx("strong",{children:"1024m (Binary → GiB):"})," ",n.jsx(t,{numberUnit:"1024m",targetUnit:"g",unitType:"binary"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"1024m (Decimal → GB):"})," ",n.jsx(t,{numberUnit:"1024m",targetUnit:"g",unitType:"decimal"})]})]})}),n.jsx(e,{size:"small",title:"2048 units: Binary vs Decimal",styles:{body:{paddingTop:0}},children:n.jsxs(i,{direction:"column",gap:"sm",children:[n.jsxs("div",{children:[n.jsx("strong",{children:"2048g (Binary → TiB):"})," ",n.jsx(t,{numberUnit:"2048g",targetUnit:"t",unitType:"binary"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"2048g (Decimal → TB):"})," ",n.jsx(t,{numberUnit:"2048g",targetUnit:"t",unitType:"decimal"})]})]})}),n.jsx(e,{size:"small",title:"Various conversions",styles:{body:{paddingTop:0}},children:n.jsxs(i,{direction:"column",gap:"sm",children:[n.jsxs("div",{children:[n.jsx("strong",{children:"1024 bytes → KiB:"})," ",n.jsx(t,{numberUnit:"1024",targetUnit:"k",unitType:"binary"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"1000 bytes → KB:"})," ",n.jsx(t,{numberUnit:"1000",targetUnit:"k",unitType:"decimal"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"512m → GiB:"})," ",n.jsx(t,{numberUnit:"512m",targetUnit:"g",unitType:"binary"})]})]})})]}),parameters:{docs:{description:{story:"Comparison showing the difference between binary (1024-based: KiB, MiB, GiB) and decimal (1000-based: KB, MB, GB) conversions."}}}},a={render:()=>n.jsx(i,{direction:"column",gap:"md",children:n.jsx(e,{size:"small",title:"Automatic unit display when target rounds to 0",styles:{body:{paddingTop:0}},children:n.jsxs(i,{direction:"column",gap:"sm",children:[n.jsxs("div",{children:[n.jsx("strong",{children:"100 bytes → GiB (shows auto):"})," ",n.jsx(t,{numberUnit:"100",targetUnit:"g",unitType:"binary"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"512k → TiB (shows auto):"})," ",n.jsx(t,{numberUnit:"512k",targetUnit:"t",unitType:"binary"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"10m → TB (shows auto):"})," ",n.jsx(t,{numberUnit:"10m",targetUnit:"t",unitType:"decimal"})]})]})})}),parameters:{docs:{description:{story:"When the converted value rounds to 0 in the target unit, the component automatically displays the value in a more appropriate unit in parentheses."}}}},o={render:()=>n.jsx(i,{direction:"column",gap:"md",children:n.jsx(e,{size:"small",title:"Using postfix",styles:{body:{paddingTop:0}},children:n.jsxs(i,{direction:"column",gap:"sm",children:[n.jsxs("div",{children:[n.jsx("strong",{children:"Memory usage:"})," ",n.jsx(t,{numberUnit:"6144m",targetUnit:"g",unitType:"binary",postfix:" / 8.00"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"Storage used:"})," ",n.jsx(t,{numberUnit:"1500g",targetUnit:"t",unitType:"decimal",postfix:" used"})]}),n.jsxs("div",{children:[n.jsx("strong",{children:"Quota remaining:"})," ",n.jsx(t,{numberUnit:"512m",targetUnit:"g",unitType:"binary",postfix:" remaining"})]})]})})}),parameters:{docs:{description:{story:"The `postfix` prop adds custom text after the converted number, useful for displaying usage ratios or status."}}}},R=["Default","BinaryVsDecimal","AutoUnitFallback","WithPostfix"];var d,m,p;r.parameters={...r.parameters,docs:{...(d=r.parameters)==null?void 0:d.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    numberUnit: '1024m',
    targetUnit: 'g',
    unitType: 'binary'
  }
}`,...(p=(m=r.parameters)==null?void 0:m.docs)==null?void 0:p.source}}};var u,l,c;s.parameters={...s.parameters,docs:{...(u=s.parameters)==null?void 0:u.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md">
      <BAICard size="small" title="1024 units: Binary vs Decimal" styles={{
      body: {
        paddingTop: 0
      }
    }}>
        <BAIFlex direction="column" gap="sm">
          <div>
            <strong>1024m (Binary → GiB):</strong>{' '}
            <BAINumberWithUnit numberUnit="1024m" targetUnit="g" unitType="binary" />
          </div>
          <div>
            <strong>1024m (Decimal → GB):</strong>{' '}
            <BAINumberWithUnit numberUnit="1024m" targetUnit="g" unitType="decimal" />
          </div>
        </BAIFlex>
      </BAICard>
      <BAICard size="small" title="2048 units: Binary vs Decimal" styles={{
      body: {
        paddingTop: 0
      }
    }}>
        <BAIFlex direction="column" gap="sm">
          <div>
            <strong>2048g (Binary → TiB):</strong>{' '}
            <BAINumberWithUnit numberUnit="2048g" targetUnit="t" unitType="binary" />
          </div>
          <div>
            <strong>2048g (Decimal → TB):</strong>{' '}
            <BAINumberWithUnit numberUnit="2048g" targetUnit="t" unitType="decimal" />
          </div>
        </BAIFlex>
      </BAICard>
      <BAICard size="small" title="Various conversions" styles={{
      body: {
        paddingTop: 0
      }
    }}>
        <BAIFlex direction="column" gap="sm">
          <div>
            <strong>1024 bytes → KiB:</strong>{' '}
            <BAINumberWithUnit numberUnit="1024" targetUnit="k" unitType="binary" />
          </div>
          <div>
            <strong>1000 bytes → KB:</strong>{' '}
            <BAINumberWithUnit numberUnit="1000" targetUnit="k" unitType="decimal" />
          </div>
          <div>
            <strong>512m → GiB:</strong>{' '}
            <BAINumberWithUnit numberUnit="512m" targetUnit="g" unitType="binary" />
          </div>
        </BAIFlex>
      </BAICard>
    </BAIFlex>,
  parameters: {
    docs: {
      description: {
        story: 'Comparison showing the difference between binary (1024-based: KiB, MiB, GiB) and decimal (1000-based: KB, MB, GB) conversions.'
      }
    }
  }
}`,...(c=(l=s.parameters)==null?void 0:l.docs)==null?void 0:c.source}}};var g,y,B;a.parameters={...a.parameters,docs:{...(g=a.parameters)==null?void 0:g.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md">
      <BAICard size="small" title="Automatic unit display when target rounds to 0" styles={{
      body: {
        paddingTop: 0
      }
    }}>
        <BAIFlex direction="column" gap="sm">
          <div>
            <strong>100 bytes → GiB (shows auto):</strong>{' '}
            <BAINumberWithUnit numberUnit="100" targetUnit="g" unitType="binary" />
          </div>
          <div>
            <strong>512k → TiB (shows auto):</strong>{' '}
            <BAINumberWithUnit numberUnit="512k" targetUnit="t" unitType="binary" />
          </div>
          <div>
            <strong>10m → TB (shows auto):</strong>{' '}
            <BAINumberWithUnit numberUnit="10m" targetUnit="t" unitType="decimal" />
          </div>
        </BAIFlex>
      </BAICard>
    </BAIFlex>,
  parameters: {
    docs: {
      description: {
        story: 'When the converted value rounds to 0 in the target unit, the component automatically displays the value in a more appropriate unit in parentheses.'
      }
    }
  }
}`,...(B=(y=a.parameters)==null?void 0:y.docs)==null?void 0:B.source}}};var b,x,h;o.parameters={...o.parameters,docs:{...(b=o.parameters)==null?void 0:b.docs,source:{originalSource:`{
  render: () => <BAIFlex direction="column" gap="md">
      <BAICard size="small" title="Using postfix" styles={{
      body: {
        paddingTop: 0
      }
    }}>
        <BAIFlex direction="column" gap="sm">
          <div>
            <strong>Memory usage:</strong>{' '}
            <BAINumberWithUnit numberUnit="6144m" targetUnit="g" unitType="binary" postfix=" / 8.00" />
          </div>
          <div>
            <strong>Storage used:</strong>{' '}
            <BAINumberWithUnit numberUnit="1500g" targetUnit="t" unitType="decimal" postfix=" used" />
          </div>
          <div>
            <strong>Quota remaining:</strong>{' '}
            <BAINumberWithUnit numberUnit="512m" targetUnit="g" unitType="binary" postfix=" remaining" />
          </div>
        </BAIFlex>
      </BAICard>
    </BAIFlex>,
  parameters: {
    docs: {
      description: {
        story: 'The \`postfix\` prop adds custom text after the converted number, useful for displaying usage ratios or status.'
      }
    }
  }
}`,...(h=(x=o.parameters)==null?void 0:x.docs)==null?void 0:h.source}}};export{a as AutoUnitFallback,s as BinaryVsDecimal,r as Default,o as WithPostfix,R as __namedExportsOrder,_ as default};
