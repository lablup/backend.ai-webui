import{n as e,t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./max-SUZHSy2R.js";import{n as a,t as o}from"./uniq-CcbmtdgB.js";import{t as s}from"./compiler-runtime-DU4U6aph.js";import{t as c}from"./jsx-runtime-MKhVqBIO.js";import{n as l,t as u}from"./useBAIi18n-DrDxx8Qn.js";import{n as d,r as f,t as p}from"./copy-to-clipboard-NRD3z0e0.js";import{n as m,t as h}from"./Text-CEH4pAR8.js";import{n as g,t as _}from"./Popover-D-3t27tU.js";import{i as v,u as y}from"./context-CGhBtiJP.js";import{n as b,t as x}from"./BAIFlex-Bj0wA43N.js";import{t as S}from"./react-relay-BQkexfz5.js";import{n as C,t as w}from"./Link-CGcJ9sEN.js";import{n as ee,t as te}from"./BAIButton-BUPnDPsX.js";import{n as ne,t as T}from"./RelayResolver-BB7zflQJ.js";var E;function D(){return(D=e((()=>{E={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`agent_ids`,storageKey:null}],type:`ComputeSessionNode`,abstractKey:null},E.hash=`42a06f8e2b4b445e08e0f94066e8ea58`})))()}function O({content:e,...t}){return(0,k.jsx)(_,{...t,content:(0,k.jsx)(y,{children:e})})}var k;function A(){return(A=e((()=>{g(),v(),k=c()})))()}var j=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.CopyToClipboard=void 0;var t=a(p()),r=a(n()),i=[`text`,`onCopy`,`options`,`children`];function a(e){return e&&e.__esModule?e:{default:e}}function o(e){"@babel/helpers - typeof";return o=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},o(e)}function s(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function c(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?s(Object(n),!0).forEach(function(t){S(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):s(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function l(e,t){if(e==null)return{};var n,r,i=u(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function u(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function d(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function f(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,C(r.key),r)}}function m(e,t,n){return t&&f(e.prototype,t),n&&f(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function h(e,t,n){return t=y(t),g(e,v()?Reflect.construct(t,n||[],y(e).constructor):t.apply(e,n))}function g(e,t){if(t&&(o(t)==`object`||typeof t==`function`))return t;if(t!==void 0)throw TypeError(`Derived constructors may only return object or undefined`);return _(e)}function _(e){if(e===void 0)throw ReferenceError(`this hasn't been initialised - super() hasn't been called`);return e}function v(){try{var e=!Boolean.prototype.valueOf.call(Reflect.construct(Boolean,[],function(){}))}catch{}return(v=function(){return!!e})()}function y(e){return y=Object.setPrototypeOf?Object.getPrototypeOf.bind():function(e){return e.__proto__||Object.getPrototypeOf(e)},y(e)}function b(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Super expression must either be null or a function`);e.prototype=Object.create(t&&t.prototype,{constructor:{value:e,writable:!0,configurable:!0}}),Object.defineProperty(e,"prototype",{writable:!1}),t&&x(e,t)}function x(e,t){return x=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(e,t){return e.__proto__=t,e},x(e,t)}function S(e,t,n){return(t=C(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function C(e){var t=w(e,`string`);return o(t)==`symbol`?t:t+``}function w(e,t){if(o(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(o(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}S(e.CopyToClipboard=function(e){function n(){var e;d(this,n);var i=[...arguments];return e=h(this,n,[].concat(i)),S(e,`onClick`,function(n){var i=e.props,a=i.text,o=i.onCopy,s=i.children,c=i.options,l=r.default.Children.only(s),u=(0,t.default)(a,c);o&&o(a,u),l!=null&&l.props&&typeof l.props.onClick==`function`&&l.props.onClick(n)}),e}return b(n,e),m(n,[{key:`render`,value:function(){var e=this.props;e.text,e.onCopy,e.options;var t=e.children,n=l(e,i),a=r.default.Children.only(t);return r.default.cloneElement(a,c(c({},n),{},{onClick:this.onClick}))}}])}(r.default.PureComponent),`defaultProps`,{onCopy:void 0,options:void 0})})),M=t(((e,t)=>{var n=j().CopyToClipboard;n.CopyToClipboard=n,t.exports=n}));function re(e){return(0,I.jsx)(`li`,{style:{listStyle:`disc`},children:(0,I.jsx)(h,{children:e})},e)}var N,P,F,I,L;function R(){return(R=e((()=>{D(),N=s(),u(),ee(),b(),C(),A(),m(),o(),i(),f(),P=M(),F=S(),I=c(),L=e=>{let t=(0,N.c)(9),{sessionFrgmt:n,maxInline:i,emptyText:o}=e,s=i===void 0?3:i,c=o===void 0?`-`:o,{t:u}=l(),f=(0,F.useFragment)(E,n),p;if(t[0]!==c||t[1]!==s||t[2]!==f.agent_ids||t[3]!==u){let e;t[5]===f.agent_ids?e=t[6]:(e=f.agent_ids??[],t[5]=f.agent_ids,t[6]=e);let n=a(e),i=n.slice(0,s).join(`, `),o=n.slice(s),l=r([n.length-s,0])||0,m;t[7]===u?m=t[8]:(m=u(`comp:BAISessionAgentIds.Agent`),t[7]=u,t[8]=m);let g=`${m} (${n.length})`;p=n.length===0?c:(0,I.jsxs)(`span`,{children:[(0,I.jsx)(h,{children:i}),l>0&&(0,I.jsxs)(I.Fragment,{children:[`\xA0`,(0,I.jsx)(O,{label:g,content:(0,I.jsxs)(`div`,{style:{maxHeight:240,overflow:`auto`,minWidth:260},children:[(0,I.jsxs)(x,{justify:`between`,align:`center`,children:[(0,I.jsx)(`span`,{children:g}),(0,I.jsx)(P.CopyToClipboard,{text:n.join(`, `),children:(0,I.jsx)(te,{size:`small`,type:`text`,icon:(0,I.jsx)(d,{size:`1em`}),children:u(`general.button.CopyAll`)})})]}),(0,I.jsx)(`ul`,{style:{paddingLeft:16,margin:0},children:o.map(re)})]}),children:(0,I.jsxs)(w,{children:[`+`,l]})})]})]}),t[0]=c,t[1]=s,t[2]=f.agent_ids,t[3]=u,t[4]=p}else p=t[4];return p}})))()}var z;function B(){return(B=e((()=>{z=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionAgentIdsFragment`}],storageKey:`compute_session_node(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`agent_ids`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`compute_session_node(id:"test-id")`}]},params:{cacheID:`6bdbf530e7619125e934b54280a794d2`,id:null,metadata:{},name:`BAISessionAgentIdsStoriesQuery`,operationKind:`query`,text:`query BAISessionAgentIdsStoriesQuery {
  compute_session_node(id: "test-id") {
    ...BAISessionAgentIdsFragment
    id
  }
}

fragment BAISessionAgentIdsFragment on ComputeSessionNode {
  agent_ids
}
`}}})(),z.hash=`068be8ce5242b69ece5f2ba69ae4069f`})))()}var V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{B(),V=s(),ne(),b(),R(),H=S(),U=c(),W={title:`Fragments/BAISessionAgentIds`,component:L,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{maxInline:{control:{type:`number`,min:1,max:10},description:`Maximum number of agent IDs to display inline`,table:{type:{summary:`number`},defaultValue:{summary:`3`}}},emptyText:{control:{type:`text`},description:`Text to display when no agents exist`,table:{type:{summary:`string`},defaultValue:{summary:`'-'`}}},sessionFrgmt:{control:!1,description:`Relay fragment reference for session`}}},G=e=>{let t=(0,V.c)(4),n;t[0]===Symbol.for(`react.memo_cache_sentinel`)?(n={},t[0]=n):n=t[0];let{compute_session_node:r}=(0,H.useLazyLoadQuery)(z,n),i;return t[1]!==r||t[2]!==e?(i=r&&(0,U.jsx)(L,{sessionFrgmt:r,...e}),t[1]=r,t[2]=e,t[3]=i):i=t[3],i},K={name:`Basic`,args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays multiple agent IDs with the default limit of 3 inline agents. Click "+2" to see the popover with remaining agents.`}}},render:({maxInline:e,emptyText:t})=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[`i-1234567890abcdef0`,`i-2345678901bcdef01`,`i-3456789012cdef012`,`i-4567890123def0123`,`i-567890124ef01234`]})},children:(0,U.jsx)(G,{maxInline:e,emptyText:t})})},q={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays a single agent ID without the popover.`}}},render:({maxInline:e,emptyText:t})=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[`i-1234567890abcdef0`]})},children:(0,U.jsx)(G,{maxInline:e,emptyText:t})})},J={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays the empty state text when no agents exist.`}}},render:({maxInline:e,emptyText:t})=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[]})},children:(0,U.jsx)(G,{maxInline:e,emptyText:t})})},Y={args:{maxInline:3,emptyText:`No agents available`},parameters:{docs:{description:{story:`Displays custom empty state text.`}}},render:({maxInline:e,emptyText:t})=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[]})},children:(0,U.jsx)(G,{maxInline:e,emptyText:t})})},X={args:{maxInline:5,emptyText:`-`},parameters:{docs:{description:{story:`Displays many agent IDs with maxInline set to 5. Click "+5" to see the popover with 10 total agents.`}}},render:({maxInline:e,emptyText:t})=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:Array.from({length:10},(e,t)=>`i-agent-${t+1}`)})},children:(0,U.jsx)(G,{maxInline:e,emptyText:t})})},Z={parameters:{docs:{description:{story:`Displays all different configurations of agent ID display.`}}},render:()=>{let e=[{label:`Single agent`,agent_ids:[`i-1234567890abcdef0`],maxInline:3},{label:`Multiple agents (default)`,agent_ids:[`i-agent-1`,`i-agent-2`,`i-agent-3`,`i-agent-4`,`i-agent-5`],maxInline:3},{label:`Many agents (maxInline: 5)`,agent_ids:Array.from({length:10},(e,t)=>`i-agent-${t+1}`),maxInline:5},{label:`Empty state`,agent_ids:[],maxInline:3}];return(0,U.jsx)(x,{direction:`column`,gap:`md`,align:`start`,children:e.map((e,t)=>(0,U.jsx)(T,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:e.agent_ids})},children:(0,U.jsxs)(x,{direction:`row`,gap:`md`,align:`start`,children:[(0,U.jsx)(`div`,{style:{width:240},children:(0,U.jsxs)(`strong`,{children:[e.label,`:`]})}),(0,U.jsx)(G,{maxInline:e.maxInline})]})},t))})}},Q=[`Default`,`SingleAgent`,`Empty`,`CustomEmptyText`,`ManyAgents`,`AllVariants`],K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
    ComputeSessionNode: () => ({
      agent_ids: ['i-1234567890abcdef0', 'i-2345678901bcdef01', 'i-3456789012cdef012', 'i-4567890123def0123', 'i-567890124ef01234']
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...K.parameters?.docs?.source},description:{story:`Default story showing multiple agent IDs.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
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
    ComputeSessionNode: () => ({
      agent_ids: ['i-1234567890abcdef0']
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...q.parameters?.docs?.source},description:{story:`Story showing single agent ID.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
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
    ComputeSessionNode: () => ({
      agent_ids: []
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...J.parameters?.docs?.source},description:{story:`Story showing empty state.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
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
    ComputeSessionNode: () => ({
      agent_ids: []
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...Y.parameters?.docs?.source},description:{story:`Story showing custom empty text.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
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
    ComputeSessionNode: () => ({
      agent_ids: Array.from({
        length: 10
      }, (_, i) => \`i-agent-\${i + 1}\`)
    })
  }}>
      <QueryResolver maxInline={maxInline} emptyText={emptyText} />
    </RelayResolver>
}`,...X.parameters?.docs?.source},description:{story:`Story showing many agent IDs with custom inline limit.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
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
        ComputeSessionNode: () => ({
          agent_ids: variant.agent_ids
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
}`,...Z.parameters?.docs?.source},description:{story:`Story showing all variants together.`,...Z.parameters?.docs?.description}}}})))()}$();export{Z as AllVariants,Y as CustomEmptyText,K as Default,J as Empty,X as ManyAgents,q as SingleAgent,Q as __namedExportsOrder,W as default};