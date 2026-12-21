import{n as e,t}from"./rolldown-runtime-sJBDdmOt.js";import{t as n}from"./react-DlPsW1c0.js";import{n as r,t as i}from"./max-SUZHSy2R.js";import{n as a,t as o}from"./uniq-CcbmtdgB.js";import{t as s}from"./jsx-runtime-MKhVqBIO.js";import{n as c,t as l}from"./useBAIi18n-BZf3DQOW.js";import{t as u}from"./compiler-runtime-DU4U6aph.js";import{n as d,r as f,t as p}from"./copy-to-clipboard-CK9oSJ_O.js";import{n as m,t as h}from"./Text-BYGohqEv.js";import{n as g,t as _}from"./BAIFlex-Dh194mfP.js";import{t as v}from"./react-relay-BQkexfz5.js";import{n as y,t as b}from"./Link-DhweVFHf.js";import{n as x,t as S}from"./BAIButton-CGV34qeI.js";import{n as C,t as w}from"./Popover-Dt-NY01J.js";import{n as T,t as E}from"./RelayResolver-BpHLHiEJ.js";var D;function O(){return(O=e((()=>{D={argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsFragment`,selections:[{alias:null,args:null,kind:`ScalarField`,name:`agent_ids`,storageKey:null}],type:`ComputeSessionNode`,abstractKey:null},D.hash=`42a06f8e2b4b445e08e0f94066e8ea58`})))()}var k=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.CopyToClipboard=void 0;var t=a(p()),r=a(n()),i=[`text`,`onCopy`,`options`,`children`];function a(e){return e&&e.__esModule?e:{default:e}}function o(e){"@babel/helpers - typeof";return o=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},o(e)}function s(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function c(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?s(Object(n),!0).forEach(function(t){S(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):s(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function l(e,t){if(e==null)return{};var n,r,i=u(e,t);if(Object.getOwnPropertySymbols){var a=Object.getOwnPropertySymbols(e);for(r=0;r<a.length;r++)n=a[r],t.indexOf(n)===-1&&{}.propertyIsEnumerable.call(e,n)&&(i[n]=e[n])}return i}function u(e,t){if(e==null)return{};var n={};for(var r in e)if({}.hasOwnProperty.call(e,r)){if(t.indexOf(r)!==-1)continue;n[r]=e[r]}return n}function d(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)}function f(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,C(r.key),r)}}function m(e,t,n){return t&&f(e.prototype,t),n&&f(e,n),Object.defineProperty(e,"prototype",{writable:!1}),e}function h(e,t,n){return t=y(t),g(e,v()?Reflect.construct(t,n||[],y(e).constructor):t.apply(e,n))}function g(e,t){if(t&&(o(t)==`object`||typeof t==`function`))return t;if(t!==void 0)throw TypeError(`Derived constructors may only return object or undefined`);return _(e)}function _(e){if(e===void 0)throw ReferenceError(`this hasn't been initialised - super() hasn't been called`);return e}function v(){try{var e=!Boolean.prototype.valueOf.call(Reflect.construct(Boolean,[],function(){}))}catch{}return(v=function(){return!!e})()}function y(e){return y=Object.setPrototypeOf?Object.getPrototypeOf.bind():function(e){return e.__proto__||Object.getPrototypeOf(e)},y(e)}function b(e,t){if(typeof t!=`function`&&t!==null)throw TypeError(`Super expression must either be null or a function`);e.prototype=Object.create(t&&t.prototype,{constructor:{value:e,writable:!0,configurable:!0}}),Object.defineProperty(e,"prototype",{writable:!1}),t&&x(e,t)}function x(e,t){return x=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(e,t){return e.__proto__=t,e},x(e,t)}function S(e,t,n){return(t=C(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function C(e){var t=w(e,`string`);return o(t)==`symbol`?t:t+``}function w(e,t){if(o(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(o(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}S(e.CopyToClipboard=function(e){function n(){var e;d(this,n);var i=[...arguments];return e=h(this,n,[].concat(i)),S(e,`onClick`,function(n){var i=e.props,a=i.text,o=i.onCopy,s=i.children,c=i.options,l=r.default.Children.only(s),u=(0,t.default)(a,c);o&&o(a,u),l!=null&&l.props&&typeof l.props.onClick==`function`&&l.props.onClick(n)}),e}return b(n,e),m(n,[{key:`render`,value:function(){var e=this.props;e.text,e.onCopy,e.options;var t=e.children,n=l(e,i),a=r.default.Children.only(t);return r.default.cloneElement(a,c(c({},n),{},{onClick:this.onClick}))}}])}(r.default.PureComponent),`defaultProps`,{onCopy:void 0,options:void 0})})),A=t(((e,t)=>{var n=k().CopyToClipboard;n.CopyToClipboard=n,t.exports=n}));function j(e){return(0,F.jsx)(`li`,{style:{listStyle:`disc`},children:(0,F.jsx)(h,{children:e})},e)}var M,N,P,F,I;function L(){return(L=e((()=>{O(),M=u(),l(),x(),g(),y(),w(),m(),o(),i(),f(),N=A(),P=v(),F=s(),I=e=>{"use memo";let t=(0,M.c)(16),{sessionFrgmt:n,maxInline:i,emptyText:o}=e,s=i===void 0?3:i,l=o===void 0?`-`:o,{t:u}=c(),f=(0,P.useFragment)(D,n),p;t[0]===f.agent_ids?p=t[1]:(p=a(f.agent_ids??[]),t[0]=f.agent_ids,t[1]=p);let m=p,g;t[2]!==m||t[3]!==s?(g=m.slice(0,s).join(`, `),t[2]=m,t[3]=s,t[4]=g):g=t[4];let v=g,y;if(t[5]!==m||t[6]!==l||t[7]!==v||t[8]!==s||t[9]!==u){let e=m.slice(s),n;t[11]!==m.length||t[12]!==s?(n=r([m.length-s,0])||0,t[11]=m.length,t[12]=s,t[13]=n):n=t[13];let i=n,a;t[14]===u?a=t[15]:(a=u(`comp:BAISessionAgentIds.Agent`),t[14]=u,t[15]=a);let o=`${a} (${m.length})`;y=m.length===0?l:(0,F.jsxs)(`span`,{children:[(0,F.jsx)(h,{children:v}),i>0&&(0,F.jsxs)(F.Fragment,{children:[`\xA0`,(0,F.jsx)(C,{label:o,content:(0,F.jsxs)(`div`,{style:{maxHeight:240,overflow:`auto`,minWidth:260},children:[(0,F.jsxs)(_,{justify:`between`,align:`center`,children:[(0,F.jsx)(`span`,{children:o}),(0,F.jsx)(N.CopyToClipboard,{text:m.join(`, `),children:(0,F.jsx)(S,{size:`small`,type:`text`,icon:(0,F.jsx)(d,{size:`1em`}),children:u(`general.button.CopyAll`)})})]}),(0,F.jsx)(`ul`,{style:{paddingLeft:16,margin:0},children:e.map(j)})]}),children:(0,F.jsxs)(b,{children:[`+`,i]})})]})]}),t[5]=m,t[6]=l,t[7]=v,t[8]=s,t[9]=u,t[10]=y}else y=t[10];return y}})))()}var R;function z(){return(z=e((()=>{R=(function(){var e=[{kind:`Literal`,name:`id`,value:`test-id`}];return{fragment:{argumentDefinitions:[],kind:`Fragment`,metadata:null,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{args:null,kind:`FragmentSpread`,name:`BAISessionAgentIdsFragment`}],storageKey:`compute_session_node(id:"test-id")`}],type:`Query`,abstractKey:null},kind:`Request`,operation:{argumentDefinitions:[],kind:`Operation`,name:`BAISessionAgentIdsStoriesQuery`,selections:[{alias:null,args:e,concreteType:`ComputeSessionNode`,kind:`LinkedField`,name:`compute_session_node`,plural:!1,selections:[{alias:null,args:null,kind:`ScalarField`,name:`agent_ids`,storageKey:null},{alias:null,args:null,kind:`ScalarField`,name:`id`,storageKey:null}],storageKey:`compute_session_node(id:"test-id")`}]},params:{cacheID:`6bdbf530e7619125e934b54280a794d2`,id:null,metadata:{},name:`BAISessionAgentIdsStoriesQuery`,operationKind:`query`,text:`query BAISessionAgentIdsStoriesQuery {
  compute_session_node(id: "test-id") {
    ...BAISessionAgentIdsFragment
    id
  }
}

fragment BAISessionAgentIdsFragment on ComputeSessionNode {
  agent_ids
}
`}}})(),R.hash=`068be8ce5242b69ece5f2ba69ae4069f`})))()}var B,V,H,U,W,G,K,q,J,Y,X;function Z(){return(Z=e((()=>{z(),T(),g(),L(),B=v(),V=s(),H={title:`Fragments/BAISessionAgentIds`,component:I,tags:[`autodocs`],parameters:{layout:`centered`,docs:{description:{component:`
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
        `}}},argTypes:{maxInline:{control:{type:`number`,min:1,max:10},description:`Maximum number of agent IDs to display inline`,table:{type:{summary:`number`},defaultValue:{summary:`3`}}},emptyText:{control:{type:`text`},description:`Text to display when no agents exist`,table:{type:{summary:`string`},defaultValue:{summary:`'-'`}}},sessionFrgmt:{control:!1,description:`Relay fragment reference for session`}}},U=e=>{let{compute_session_node:t}=(0,B.useLazyLoadQuery)(R,{});return t&&(0,V.jsx)(I,{sessionFrgmt:t,...e})},W={name:`Basic`,args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays multiple agent IDs with the default limit of 3 inline agents. Click "+2" to see the popover with remaining agents.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[`i-1234567890abcdef0`,`i-2345678901bcdef01`,`i-3456789012cdef012`,`i-4567890123def0123`,`i-567890124ef01234`]})},children:(0,V.jsx)(U,{maxInline:e,emptyText:t})})},G={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays a single agent ID without the popover.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[`i-1234567890abcdef0`]})},children:(0,V.jsx)(U,{maxInline:e,emptyText:t})})},K={args:{maxInline:3,emptyText:`-`},parameters:{docs:{description:{story:`Displays the empty state text when no agents exist.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[]})},children:(0,V.jsx)(U,{maxInline:e,emptyText:t})})},q={args:{maxInline:3,emptyText:`No agents available`},parameters:{docs:{description:{story:`Displays custom empty state text.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:[]})},children:(0,V.jsx)(U,{maxInline:e,emptyText:t})})},J={args:{maxInline:5,emptyText:`-`},parameters:{docs:{description:{story:`Displays many agent IDs with maxInline set to 5. Click "+5" to see the popover with 10 total agents.`}}},render:({maxInline:e,emptyText:t})=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:Array.from({length:10},(e,t)=>`i-agent-${t+1}`)})},children:(0,V.jsx)(U,{maxInline:e,emptyText:t})})},Y={parameters:{docs:{description:{story:`Displays all different configurations of agent ID display.`}}},render:()=>{let e=[{label:`Single agent`,agent_ids:[`i-1234567890abcdef0`],maxInline:3},{label:`Multiple agents (default)`,agent_ids:[`i-agent-1`,`i-agent-2`,`i-agent-3`,`i-agent-4`,`i-agent-5`],maxInline:3},{label:`Many agents (maxInline: 5)`,agent_ids:Array.from({length:10},(e,t)=>`i-agent-${t+1}`),maxInline:5},{label:`Empty state`,agent_ids:[],maxInline:3}];return(0,V.jsx)(_,{direction:`column`,gap:`md`,align:`start`,children:e.map((e,t)=>(0,V.jsx)(E,{mockResolvers:{ComputeSessionNode:()=>({agent_ids:e.agent_ids})},children:(0,V.jsxs)(_,{direction:`row`,gap:`md`,align:`start`,children:[(0,V.jsx)(`div`,{style:{width:240},children:(0,V.jsxs)(`strong`,{children:[e.label,`:`]})}),(0,V.jsx)(U,{maxInline:e.maxInline})]})},t))})}},X=[`Default`,`SingleAgent`,`Empty`,`CustomEmptyText`,`ManyAgents`,`AllVariants`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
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
}`,...W.parameters?.docs?.source},description:{story:`Default story showing multiple agent IDs.`,...W.parameters?.docs?.description}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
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
}`,...G.parameters?.docs?.source},description:{story:`Story showing single agent ID.`,...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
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
}`,...K.parameters?.docs?.source},description:{story:`Story showing empty state.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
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
}`,...q.parameters?.docs?.source},description:{story:`Story showing custom empty text.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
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
}`,...J.parameters?.docs?.source},description:{story:`Story showing many agent IDs with custom inline limit.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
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
}`,...Y.parameters?.docs?.source},description:{story:`Story showing all variants together.`,...Y.parameters?.docs?.description}}}})))()}Z();export{Y as AllVariants,q as CustomEmptyText,W as Default,K as Empty,J as ManyAgents,G as SingleAgent,X as __namedExportsOrder,H as default};