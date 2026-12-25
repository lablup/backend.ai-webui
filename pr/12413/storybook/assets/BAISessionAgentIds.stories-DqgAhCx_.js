import{n as e,t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./compact-C9OPbfhP.js";import{n as a,t as o}from"./max-SUZHSy2R.js";import{n as s,t as c}from"./uniq-CcbmtdgB.js";import{t as l}from"./jsx-runtime-MKhVqBIO.js";import{n as u,t as d}from"./useBAIi18n-CR2mSYWP.js";import{n as f,r as p,t as m}from"./copy-to-clipboard-CK9oSJ_O.js";import{n as h,t as g}from"./Text-DIgVxYSn.js";import{n as _,t as v}from"./BAIFlex-DnaoYTJ1.js";import{t as y}from"./react-relay-CDKBZFrB.js";import{n as b,t as x}from"./Link-C7tnMPkn.js";import{n as S,t as C}from"./BAIButton-rosPxg1S.js";import{n as w,t as T}from"./Popover-CBqBuaOg.js";import{n as E,t as D}from"./RelayResolver-BK8h-MjU.js";var O;function k(){return(k=e((()=>{O={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsFragment`,selections:[{alias:null,args:[{kind:`Literal`,name:`limit`,value:100}],concreteType:`KernelPage`,kind:`LinkedField`,name:`kernels`,plural:!1,selections:[{alias:null,args:null,concreteType:`Kernel`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`agent`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null}],storageKey:null}],storageKey:null}],storageKey:`kernels(limit:100)`}],type:`Session`,abstractKey:null},O.hash=`c4747ad37f747c651e526873d3b4a70b`})))()}var A=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.CopyToClipboard=void 0;var t=a(m()),r=a(n()),i=[`text`,`onCopy`,`options`,`children`];function a(e){return e&&e.__esModule?e:{default:e}}function o(e){"@babel/helpers - typeof";return o=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},o(e)}function s(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function c(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?s(Object(n),!0).forEach(function(t){S(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):s(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function l(e,t){if(e==null)return{};var n,r,i=u(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function u(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function d(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function f(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,C(r.key),r)}}function p(e,t,n){return t&&f(e.prototype,t),n&&f(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function h(e,t,n){return t=y(t),g(e,v()?Reflect.construct(t,n||[],y(e).constructor):t.apply(e,n))}function g(e,t){if(t&&(o(t)==`object`||typeof t==`function`))return t;if(t!==void 0)throw TypeError(`Derived constructors may only return object or undefined`);return _(e)}function _(e){if(e===void 0)throw ReferenceError(`this hasn't been initialised - super() hasn't been called`);return e}function v(){try{var e=!Boolean.prototype.valueOf.call(Reflect.construct(Boolean,[],function(){}))}catch{}return(v=function(){return!!e})()}function y(e){return y=Object.setPrototypeOf?Object.getPrototypeOf.bind():function(e){return e.__proto__||Object.getPrototypeOf(e)},y(e)}function b(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Super expression must either be null or a function`);e.prototype=Object.create(t&&t.prototype,{constructor:{value:e,writable:!0,configurable:!0}}),Object.defineProperty(e,"prototype",{writable:!1}),t&&x(e,t)}function x(e,t){return x=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(e,t){return e.__proto__=t,e},x(e,t)}function S(e,t,n){return(t=C(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function C(e){var t=w(e,`string`);return o(t)==`symbol`?t:t+``}function w(e,t){if(o(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(o(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}S(e.CopyToClipboard=function(e){function n(){var e;d(this,n);var i=[...arguments];return e=h(this,n,[].concat(i)),S(e,`onClick`,function(n){var i=e.props,a=i.text,o=i.onCopy,s=i.children,c=i.options,l=r.default.Children.only(s),u=(0,t.default)(a,c);o&&o(a,u),l!=null&&l.props&&typeof l.props.onClick==`function`&&l.props.onClick(n)}),e}return b(n,e),p(n,[{key:`render`,value:function(){var e=this.props;e.text,e.onCopy,e.options;var t=e.children,n=l(e,i),a=r.default.Children.only(t);return r.default.cloneElement(a,c(c({},n),{},{onClick:this.onClick}))}}])}(r.default.PureComponent),`defaultProps`,{onCopy:void 0,options:void 0})})),j=t(((e,t)=>{var n=A().CopyToClipboard;n.CopyToClipboard=n,t.exports=n})),M,N,P,F,I;function L(){return(L=e((()=>{k(),d(),S(),_(),b(),T(),h(),c(),r(),o(),p(),M=n(),N=j(),P=y(),F=l(),I=({sessionFrgmt:e,maxInline:t=3,emptyText:n=`-`})=>{let{t:r}=u(),o=(0,P.useFragment)(O,e),c=(0,M.useMemo)(()=>s(i(o.kernels.items.map(e=>e.agent?.name))),[o.kernels.items]),l=c.slice(0,t).join(`, `),d=c.slice(t),p=a([c.length-t,0])||0,m=`${r(`comp:BAISessionAgentIds.Agent`)} (${c.length})`;return c.length===0?n:(0,F.jsxs)(`span`,{children:[(0,F.jsx)(g,{children:l}),p>0&&(0,F.jsxs)(F.Fragment,{children:[`\xA0`,(0,F.jsx)(w,{label:m,content:(0,F.jsxs)(`div`,{style:{maxHeight:240,overflow:`auto`,minWidth:260},children:[(0,F.jsxs)(v,{justify:`between`,align:`center`,children:[(0,F.jsx)(`span`,{children:m}),(0,F.jsx)(N.CopyToClipboard,{text:c.join(`, `),children:(0,F.jsx)(C,{size:`small`,type:`text`,icon:(0,F.jsx)(f,{size:`1em`}),children:r(`general.button.CopyAll`)})})]}),(0,F.jsx)(`ul`,{style:{paddingLeft:16,margin:0},children:d.map(e=>(0,F.jsx)(`li`,{style:{listStyle:`disc`},children:(0,F.jsx)(g,{children:e})},e))})]}),children:(0,F.jsxs)(x,{children:[`+`,p]})})]})]})}})))()}var R;function z(){return(z=e((()=>{R=(function(){var e=[{kind:`Literal`,name:`id`,value:`00000000-0000-0000-0000-000000000000`}],t={alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null};return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionAgentIdsFragment`}],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`Session`,kind:`LinkedField`,name:`session`,plural:!1,selections:[{alias:null,args:[{kind:`Literal`,name:`limit`,value:100}],concreteType:`KernelPage`,kind:`LinkedField`,name:`kernels`,plural:!1,selections:[{alias:null,args:null,concreteType:`Kernel`,kind:`LinkedField`,name:`items`,plural:!0,selections:[{alias:null,args:null,kind:`ScalarField`,name:`fieldId`,storageKey:null},{alias:null,args:null,concreteType:`Agent`,kind:`LinkedField`,name:`agent`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`entityId`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`name`,storageKey:null},t],storageKey:null},t],storageKey:null}],storageKey:`kernels(limit:100)`},t],storageKey:`session(id:"00000000-0000-0000-0000-000000000000")`}]},params:{cacheID:`8fe27242b0d03dd3be05f2dc2db072d9`,id:null,metadata:{},name:`BAISessionAgentIdsStoriesQuery`,operationKind:`query`,text:`query BAISessionAgentIdsStoriesQuery {
  session(id: "00000000-0000-0000-0000-000000000000") {
    ...BAISessionAgentIdsFragment
    id
  }
}

fragment BAISessionAgentIdsFragment on Session {
  kernels(limit: 100) {
    items {
      fieldId
      agent {
        entityId
        name
        id
      }
      id
    }
  }
}
`}}})(),R.hash=`785bc32eab0cd9f1a81baaa3cd59295a`})))()}var B,V,H,U,W,G,K,q,J,Y,X,Z;function Q(){return(Q=e((()=>{z(),E(),_(),L(),B=y(),V=l(),H={title:`Fragments/BAISessionAgentIds`,component:I,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
**BAISessionAgentIds** displays a list of agent IDs for compute sessions.

## Features
- Inline display of agent IDs with configurable limit
- Popover to show remaining agent IDs when exceeding limit
- Copy all agent IDs to clipboard functionality
- Removes duplicate agent IDs automatically
- Customizable empty state text

## Usage
\`\`\`tsx
// Default (shows up to 3 agent IDs inline)
<BAISessionAgentIds sessionFrgmt={session} />

// Custom inline limit
<BAISessionAgentIds sessionFrgmt={session} maxInline={5} />

// Custom empty text
<BAISessionAgentIds sessionFrgmt={session} emptyText="No agents" />
\`\`\`

## Props
| Name | Type | Default | Description |
|------|------|---------|-------------|
| \`sessionFrgmt\` | \`BAISessionAgentIdsFragment$key\` | - | Relay fragment reference for session |
| \`maxInline\` | \`number\` | \`3\` | Maximum number of agent IDs to display inline |
| \`emptyText\` | \`string\` | \`'-'\` | Text to display when no agents exist |
        `}}},argTypes:{maxInline:{control:{type:`number`,min:1,max:10},description:`Maximum number of agent IDs to display inline`,table:{type:{summary:`number`},defaultValue:{summary:`3`}}},emptyText:{control:{type:`text`},description:`Text to display when no agents exist`,table:{type:{summary:`string`},defaultValue:{summary:`'-'`}}},sessionFrgmt:{control:!1,description:`Relay fragment reference for session`}}},U=e=>({items:e.map(e=>({agent:{name:e}}))}),W=e=>{let{session:t}=(0,B.useLazyLoadQuery)(R,{});return t&&(0,V.jsx)(I,{sessionFrgmt:t,...e})},G={name:`Basic`,args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays multiple agent IDs with the default limit of 3 inline agents. Click "+2" to see the popover with remaining agents.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U([`i-1234567890abcdef0`,`i-2345678901bcdef01`,`i-3456789012cdef012`,`i-4567890123def0123`,`i-567890124ef01234`])})},children:(0,V.jsx)(W,{maxInline:e,emptyText:t})})},K={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays a single agent ID without the popover.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U([`i-1234567890abcdef0`])})},children:(0,V.jsx)(W,{maxInline:e,emptyText:t})})},q={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays the empty state text when no agents exist.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U([])})},children:(0,V.jsx)(W,{maxInline:e,emptyText:t})})},J={args:{maxInline:3,emptyText:`No agents available`},parameters:{docs:{description:{story:`Displays custom empty state text.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U([])})},children:(0,V.jsx)(W,{maxInline:e,emptyText:t})})},Y={args:{maxInline:5,emptyText:`-`},parameters:{docs:{description:{story:`Displays many agent IDs with maxInline set to 5. Click "+5" to see the popover with 10 total agents.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U(Array.from({length:10},(e,t)=>`i-agent-${t+1}`))})},children:(0,V.jsx)(W,{maxInline:e,emptyText:t})})},X={parameters:{docs:{description:{story:`Displays all different configurations of agent ID display.`}}},render:()=>{let e=[{label:`Single agent`,agent_ids:[`i-1234567890abcdef0`],maxInline:3},{label:`Multiple agents (default)`,agent_ids:[`i-agent-1`,`i-agent-2`,`i-agent-3`,`i-agent-4`,`i-agent-5`],maxInline:3},{label:`Many agents (maxInline: 5)`,agent_ids:Array.from({length:10},(e,t)=>`i-agent-${t+1}`),maxInline:5},{label:`Empty state`,agent_ids:[],maxInline:3}];return(0,V.jsx)(v,{direction:`column`,gap:`md`,align:`start`,children:e.map((e,t)=>(0,V.jsx)(D,{mockResolvers:{Session:()=>({kernels:U(e.agent_ids)})},children:(0,V.jsxs)(v,{direction:`row`,gap:`md`,align:`start`,children:[(0,V.jsx)(`div`,{style:{width:240},children:(0,V.jsxs)(`strong`,{children:[e.label,`:`]})}),(0,V.jsx)(W,{maxInline:e.maxInline})]})},t))})}},Z=[`Default`,`SingleAgent`,`Empty`,`CustomEmptyText`,`ManyAgents`,`AllVariants`],G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  name: 'Basic',
  args: {
    maxInline: 3,
    emptyText: '-'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays multiple agent IDs with the default limit of 3 inline agents. Click "+2" to see the popover with remaining agents.'
      }
    }
  },
  render: ({
    maxInline,
    emptyText
  }) => <RelayResolver mockResolvers={{
    Session: () => ({
      kernels: kernelsOf(['i-1234567890abcdef0', 'i-2345678901bcdef01', 'i-3456789012cdef012', 'i-4567890123def0123', 'i-567890124ef01234'])
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...G.parameters?.docs?.source},description:{story:`Default story showing multiple agent IDs.`,...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    maxInline: 3,
    emptyText: '-'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays a single agent ID without the popover.'
      }
    }
  },
  render: ({
    maxInline,
    emptyText
  }) => <RelayResolver mockResolvers={{
    Session: () => ({
      kernels: kernelsOf(['i-1234567890abcdef0'])
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...K.parameters?.docs?.source},description:{story:`Story showing single agent ID.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: {
    maxInline: 3,
    emptyText: '-'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays the empty state text when no agents exist.'
      }
    }
  },
  render: ({
    maxInline,
    emptyText
  }) => <RelayResolver mockResolvers={{
    Session: () => ({
      kernels: kernelsOf([])
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...q.parameters?.docs?.source},description:{story:`Story showing empty state.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    maxInline: 3,
    emptyText: 'No agents available'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays custom empty state text.'
      }
    }
  },
  render: ({
    maxInline,
    emptyText
  }) => <RelayResolver mockResolvers={{
    Session: () => ({
      kernels: kernelsOf([])
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Story showing custom empty text.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: {
    maxInline: 5,
    emptyText: '-'
  },
  parameters: {
    docs: {
      description: {
        story: 'Displays many agent IDs with maxInline set to 5. Click "+5" to see the popover with 10 total agents.'
      }
    }
  },
  render: ({
    maxInline,
    emptyText
  }) => <RelayResolver mockResolvers={{
    Session: () => ({
      kernels: kernelsOf(Array.from({
        length: 10
      }, (_, i) => \`i-agent-\${i + 1}\`))
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Story showing many agent IDs with custom inline limit.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  parameters: {
    docs: {
      description: {
        story: 'Displays all different configurations of agent ID display.'
      }
    }
  },
  render: () => {
    const variants = [{
      label: 'Single agent',
      agent_ids: ['i-1234567890abcdef0'],
      maxInline: 3
    }, {
      label: 'Multiple agents (default)',
      agent_ids: ['i-agent-1', 'i-agent-2', 'i-agent-3', 'i-agent-4', 'i-agent-5'],
      maxInline: 3
    }, {
      label: 'Many agents (maxInline: 5)',
      agent_ids: Array.from({
        length: 10
      }, (_, i) => \`i-agent-\${i + 1}\`),
      maxInline: 5
    }, {
      label: 'Empty state',
      agent_ids: [],
      maxInline: 3
    }];
    return <BAIFlex direction="column" gap="md" align="start">
        {variants.map((variant, index) => <RelayResolver key={index} mockResolvers={{
        Session: () => ({
          kernels: kernelsOf(variant.agent_ids)
        })
      }}>
            <BAIFlex direction="row" gap="md" align="start">
              <div style={{
            width: 240
          }}>
                <strong>{variant.label}:</strong>
              </div>
              <QueryResolver maxInline={variant.maxInline} />
            </BAIFlex>
          </RelayResolver>)}
      </BAIFlex>;
  }
}`,...X.parameters?.docs?.source},description:{story:`Story showing all variants together.`,...X.parameters?.docs?.description}}}})))()}Q();export{X as AllVariants,J as CustomEmptyText,G as Default,q as Empty,Y as ManyAgents,K as SingleAgent,Z as __namedExportsOrder,H as default};